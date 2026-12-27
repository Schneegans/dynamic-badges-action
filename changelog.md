<!--
SPDX-FileCopyrightText: Simon Schneegans <code@simonschneegans.de>
SPDX-License-Identifier: CC-BY-4.0
-->

# Changelog of the Dynamic Badges Action

## [unreleased]

**Release Date:** TBD

#### Changes

- If debug logging is enabled or `ACTIONS_RUNNER_DEBUG` is set to `true`, the action now prints all input values and all requests sent to the gist API.
- Removed the old and now unsupported `logoPosition` and `logoWidth` parameters and added support for the new `logoSize` parameter instead. Thanks to [@jamessouth](https://github.com/jamessouth) for this contribution!
- Updated dependencies, which also fixes a known vulnerability in one of them. Badges created in SVG mode now use the new shields.io color palette with higher text contrast.

## [Dynamic Badges Action 1.9.0](https://github.com/Schneegans/dynamic-badges-action/tree/v1.9.0)

**Release Date:** 2026-07-10

#### Changes

- Migrated gist updates to the latest GitHub API conventions (2026): updated request method, versioning, and auth/header format to stay compatible with current REST behavior. Thanks to [@pionl](https://github.com/pionl) for this contribution!
- Improved action reliability and execution flow: refactored to consistent async/await with proper waiting on network updates, reducing timing-related failures. Thanks to [@pionl](https://github.com/pionl) for this contribution!

## [Dynamic Badges Action 1.8.0](https://github.com/Schneegans/dynamic-badges-action/tree/v1.8.0)

**Release Date:** 2026-03-28

#### Changes

- The action now runs on Node 24 instead of Node 20.

## [Dynamic Badges Action 1.7.0](https://github.com/Schneegans/dynamic-badges-action/tree/v1.7.0)

**Release Date:** 2023-10-19

#### Changes

- **SVG Mode:** If your gist filename ends with `.svg` instead of `.json`, the action will now generate an SVG badge instead of a JSON file. This is useful if you cannot use shields.io for some reason. However, this SVG mode does not support all features of shields.io. Thanks to [@runarberg](https://github.com/runarberg) for this contribution!
- **New `host` Parameter:** You can now specify the host for the gist API. This is useful if you want to use the action on a GitHub enterprise instance. Thanks to [@LucBerge](https://github.com/LucBerge) for this idea!
- Fixed a bug which caused the gist not to be updated if the label or message of the badge contained characters which have a different encoding length in UTF8 and UTF16,
- The code has received some major refactoring. If you encounter any problems, please open an issue!
- The action now runs on Node 20 instead of Node 16.
- The repository is now compliant with the [REUSE Specification](https://reuse.software/) of the Free Software Foundation Europe.

## [Dynamic Badges Action 1.6.0](https://github.com/Schneegans/dynamic-badges-action/tree/v1.6.0)

**Release Date:** 2022-10-13

#### Changes

- The action now runs on Node 16 instead of the deprecated Node 12.

## [Dynamic Badges Action 1.5.0](https://github.com/Schneegans/dynamic-badges-action/tree/v1.5.0)

**Release Date:** 2022-10-09

#### Changes

- The gist is now not updated anymore if the content did not change. This prevents many gist revisions without actual changes. You can restore the original behavior by setting the optional `forceUpdate` parameter to `true`. A BIG thanks to [@MishaKav](https://github.com/MishaKav) for this contribution!
- Example color range badges have been added to the README.
- All node dependencies have been updated.

## [Dynamic Badges Action 1.4.0](https://github.com/Schneegans/dynamic-badges-action/tree/v1.4.0)

**Release Date:** 2022-05-15

#### Changes

- Fixed a bug which caused the action to fail if the value for the automatic color range was out of bounds. Thanks to [@LucasWolfgang](https://github.com/LucasWolfgang) for this fix!

## [Dynamic Badges Action 1.3.0](https://github.com/Schneegans/dynamic-badges-action/tree/v1.3.0)

**Release Date:** 2022-04-18

#### Changes

- Added the possibility to generate the badge color automatically between red and green based on a numerical value and its bounds. Thanks to [@LucasWolfgang](https://github.com/LucasWolfgang) for this contribution!

## [Dynamic Badges Action 1.2.0](https://github.com/Schneegans/dynamic-badges-action/tree/v1.2.0)

**Release Date:** 2022-03-26

#### Changes

- The action does not log the response of writing the Gist anymore.
- Added this changelog.

## [Dynamic Badges Action 1.1.0](https://github.com/Schneegans/dynamic-badges-action/tree/v1.1.0)

**Release Date:** 2021-06-16

#### Changes

- The action now logs an error message when writing the Gist failed.
- Used new API for setting environment variables in the README.md examples.

## [Dynamic Badges Action 1.0.0](https://github.com/Schneegans/dynamic-badges-action/tree/v1.0.0)

**Release Date:** 2020-08-16

#### Changes

- Initial publication on GitHub.
