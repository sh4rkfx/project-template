#!/usr/bin/env bash
# Sets up a repository created from this template: labels, milestone, project
# board, merge rules, dependency alerts, GitHub Pages and the optional secret
# for the Projects check. Uses the GitHub CLI of the person running it.
set -euo pipefail

usage() {
  echo "Usage: scripts/setup-repo.sh --repo <owner/name> --project-title <title> --milestone <title> --areas <a,b,c> [--dry-run]" >&2
}

REPO="" PROJECT_TITLE="" MILESTONE="" AREAS="" DRY_RUN=false
while [ $# -gt 0 ]; do
  case "$1" in
    --repo) REPO="${2:-}"; shift 2 ;;
    --project-title) PROJECT_TITLE="${2:-}"; shift 2 ;;
    --milestone) MILESTONE="${2:-}"; shift 2 ;;
    --areas) AREAS="${2:-}"; shift 2 ;;
    --dry-run) DRY_RUN=true; shift ;;
    *) usage; exit 2 ;;
  esac
done

if [ -z "$REPO" ] || [ -z "$PROJECT_TITLE" ] || [ -z "$MILESTONE" ]; then
  usage
  exit 2
fi
OWNER="${REPO%%/*}"

# Runs a command, or prints it in dry-run mode. Failures are reported, not fatal,
# so that an object that already exists does not stop the setup.
run() {
  if $DRY_RUN; then
    echo "DRY-RUN: $*"
  elif ! "$@"; then
    echo "Skipped or failed (it may already exist): $*" >&2
  fi
}

# Like run, but sends the text in $STDIN to the command.
run_with_stdin() {
  if $DRY_RUN; then
    echo "DRY-RUN: $*"
    echo "$STDIN"
  elif ! printf '%s' "$STDIN" | "$@"; then
    echo "Skipped or failed (it may already exist): $*" >&2
  fi
}

echo "== Labels"
run gh label create epic --repo "$REPO" --color 5319e7 --description "Hierarchy level: epic" --force
run gh label create feature --repo "$REPO" --color 1d76db --description "Hierarchy level: feature" --force
run gh label create story --repo "$REPO" --color 0e8a16 --description "Hierarchy level: user story" --force
run gh label create bug --repo "$REPO" --color d73a4a --description "Hierarchy level: defect" --force
IFS=',' read -ra AREA_LIST <<<"$AREAS"
for area in "${AREA_LIST[@]}"; do
  [ -n "$area" ] && run gh label create "$area" --repo "$REPO" --color c5def5 --description "Area: $area" --force
done

echo "== Milestone"
run gh api "repos/$REPO/milestones" -f "title=$MILESTONE"

echo "== Project board"
if $DRY_RUN; then
  echo "DRY-RUN: gh project create --owner $OWNER --title $PROJECT_TITLE"
  echo "DRY-RUN: gh project link <number> --owner $OWNER --repo $REPO"
else
  NUMBER=$(gh project create --owner "$OWNER" --title "$PROJECT_TITLE" --format json --jq '.number' || true)
  if [ -n "$NUMBER" ]; then
    run gh project link "$NUMBER" --owner "$OWNER" --repo "$REPO"
  else
    echo "The project could not be created. The GitHub CLI needs the project scope: gh auth refresh -s project" >&2
  fi
fi
echo "Manual step: set the Status options of the board to Backlog, Ready, In Progress, In Review, Done."

echo "== Merge rules for the default branch"
STDIN=$(cat <<'JSON'
{
  "name": "main",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": false,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": true,
        "required_status_checks": [
          { "context": "quality" },
          { "context": "tests" },
          { "context": "pr-rules" },
          { "context": "security" }
        ]
      }
    }
  ]
}
JSON
)
run_with_stdin gh api -X POST "repos/$REPO/rulesets" --input -

echo "== Dependency alerts (needed by the dependency review in CI)"
run gh api -X PUT "repos/$REPO/vulnerability-alerts"

echo "== GitHub Pages"
run gh api -X POST "repos/$REPO/pages" -f build_type=workflow

echo "== Secret for the Projects check"
if [ -n "${PROJECT_READ_TOKEN:-}" ]; then
  STDIN="$PROJECT_READ_TOKEN"
  if $DRY_RUN; then
    echo "DRY-RUN: gh secret set PROJECT_READ_TOKEN --repo $REPO"
  else
    run_with_stdin gh secret set PROJECT_READ_TOKEN --repo "$REPO"
  fi
else
  echo "PROJECT_READ_TOKEN is not set: the Projects field of pull requests will not be checked." >&2
fi

echo "Done."
