# Compatibility tests

The `WordPress and Elementor compatibility` workflow installs real WordPress and Elementor distributions in isolated GitHub Actions runners, activates this plugin, and checks that all three load together.

The default matrix covers:

| WordPress | PHP | Elementor |
| --- | --- | --- |
| 6.0 (declared minimum) | 7.4 (declared minimum) | 3.21.0 (declared minimum) |
| 6.5 | 8.1 | 3.25.10 |
| Latest available | 8.3 | 4.4.4 |

These are installation and runtime smoke tests. They do not claim to replace browser-based editor tests or a complete functional test of every Elementor feature.

## Optional Elementor Pro coverage

Elementor Pro is proprietary and is not downloaded from the public WordPress plugin directory. To enable the Pro step, add a repository Actions secret named `ELEMENTOR_PRO_ZIP_URL` containing a private, temporary or otherwise access-controlled direct download URL for a ZIP archive that the repository owner is authorized to use.

When the secret is absent, the workflow explicitly skips Pro installation and does not report Pro as tested. The Pro step installs the supplied archive and verifies that its version constant is loaded. It does not store a license key. Use a URL with an appropriate lifetime and access restrictions; do not put credentials in workflow files or logs.

The Pro check uses the supplied archive version across the matrix. It is not a historical multi-version Pro matrix unless separate authorized archives are deliberately configured in a future change.
