import saved from "../data/releases.json" with { type: "json" }

export interface Release {
  version: string
  /** When it was published, as an ISO date and time in UTC. */
  date: string
}

const lastKnown: Record<string, Release | undefined> = saved

/** Read a repository's latest release from GitHub, or throw if anything looks wrong. */
export async function fetchRelease(repo: string): Promise<Release> {
  // GitHub Actions sets GITHUB_API_URL itself. The tests use it to play GitHub.
  const api = process.env["GITHUB_API_URL"] || "https://api.github.com"
  const token = process.env["GITHUB_TOKEN"]
  const response = await fetch(`${api}/repos/${repo}/releases/latest`, {
    headers: {
      accept: "application/vnd.github+json",
      // GitHub wants a client name. Keep it generic.
      "user-agent": "static-site-build",
      ...(token && { authorization: `Bearer ${token}` }),
    },
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`)

  const body = (await response.json()) as Record<string, unknown> | null
  const version = /^v?(\d+(?:\.\d+){1,3}(?:-[\w.]+)?)$/.exec(
    String(body?.["tag_name"]),
  )?.[1]
  const date = new Date(String(body?.["published_at"]))
  if (!version || Number.isNaN(date.getTime()))
    throw new Error("GitHub’s answer had no usable version or date")
  return { version, date: date.toISOString() }
}

function warn(message: string) {
  console.warn(`\n⚠️  ${message}\n`)
  // Shows up on the summary page of a GitHub Actions run.
  if (process.env["GITHUB_ACTIONS"]) console.log(`::warning::${message}`)
}

const asked = new Map<string, Promise<Release | undefined>>()

/**
 * The latest release, or the last known one from src/data/releases.json when
 * GitHub can't say. Never throws, so a GitHub outage can't stop a build.
 */
export function latestRelease(repo: string): Promise<Release | undefined> {
  let answer = asked.get(repo)
  if (!answer) {
    answer = fetchRelease(repo).catch((error: unknown) => {
      const known = lastKnown[repo]
      const reason = error instanceof Error ? error.message : String(error)
      warn(
        `Could not read the latest release of ${repo} (${reason}). ` +
          (known
            ? `Using the last known version, ${known.version}.`
            : "There is no last known version, so the page leaves it out."),
      )
      return known
    })
    asked.set(repo, answer)
  }
  return answer
}
