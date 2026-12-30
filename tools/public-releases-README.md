# Public releases
The homepage contains a manually verified public YouTube Shorts list separate from hosted films. It is empty until exact links can be verified; the official channel link remains visible at every viewport. Do not copy production/private/archived film registries into this public repo.
For each newly released Short:
1. Check the exact public URL from the official @stillherecore channel without using private preview access.
2. Add the public title, 11-character video ID, publication ("public"), publishedAt and verifiedAt (both YYYY-MM-DD) to tools/public-releases.json.
3. Run node tools/build-releases.mjs and node --test tools/releases.test.mjs. Review the generated index.html and check the new link before pushing.
The builder creates only ordinary external YouTube links (no embed, tracking, preload or third-party image request). Remove an entry if a release is deleted, made private, or otherwise intentionally removed from the catalogue.
