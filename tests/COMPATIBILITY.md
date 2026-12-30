# Compatibility tests

The `WordPress and Elementor compatibility` workflow installs real WordPress and Elementor distributions in isolated GitHub Actions runners, activates this plugin, and verifies that the plugin completes its own initialization hook (`fep/init`).

The default matrix covers:

| WordPress | PHP | Elementor |
| --- | --- | --- |
| 6.0 (declared minimum) | 7.4 (declared minimum) | 3.21.0 (declared minimum) |
| 6.5 | 8.1 | 3.25.10 |
| Latest available | 8.3 | 4.4.4 |

Each job downloads WordPress and Elementor, creates a MariaDB-backed site, activates Elementor and this plugin, and checks the loaded versions and initialization hooks. These are installation and runtime smoke tests. They do not replace browser-based editor tests or a complete functional test of every Elementor feature.

## Optional Elementor Pro coverage

Elementor Pro is proprietary and is not downloaded from the public WordPress plugin directory. To enable the Pro step, add a repository Actions secret named `ELEMENTOR_PRO_ZIP_URL` containing a private, temporary or otherwise access-controlled direct download URL for a ZIP archive that the repository owner is authorized to use.

When the secret is absent, the workflow skips Pro installation and does not report Pro as tested. When supplied, the workflow installs the archive and verifies that its version constant is loaded. It does not store a license key. The download URL is suppressed from curl error output and must never be placed in the workflow file or committed to the repository.

The Pro check uses the supplied archive version across the matrix. It is not a historical multi-version Pro matrix.
