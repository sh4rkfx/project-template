# GitHub conventions

## Hierarchy

Epics, features and stories are plain issues. The level is a label, the relationship is a sub-issue.

- **Epic** (label `epic`)
  - **Feature** (label `feature`), sub-issue of the epic
    - **Story** (label `story`) or **bug** (label `bug`), sub-issue of the feature

Every issue also has at least one area label, for example `ci` or `docs`.

## Sidebar

"Complete" means: no field shows "None yet", "No one" or "No milestone".

| Field        | Pull request                                   | Issue                                   |
| ------------ | ---------------------------------------------- | --------------------------------------- |
| Assignees    | The maintainer                                 | The maintainer                          |
| Labels       | At least one area label                        | Level plus at least one area label      |
| Projects     | Same board as the issue, status set            | Board set, status current               |
| Milestone    | Same as the story                              | The outcome the story contributes to    |
| Parent issue | Does not exist on a pull request               | Feature for a story, epic for a feature |
| Development  | `Closes #n` pointing at the story              | Branch or pull request linked           |
| Reviewers    | Automated review has run, findings are handled | Does not exist on an issue              |

A milestone names an outcome. It is never a version number, because every merge is its own version.

## Board

- The columns are `Backlog`, `Ready`, `In Progress`, `In Review` and `Done`.
- Issues and pull requests are both on the board. The main view is filtered to issues so that no story appears twice.

## What CI checks

A pull request without assignee, label, project, milestone or linked story fails. CI does not check the Reviewers field, because an automated review is not set up in every project.
