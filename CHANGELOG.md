# Changelog

## [10.0.3](https://github.com/ManifoldScholar/manifold/compare/10.0.2...10.0.3) (2026-12-10)


### Bug Fixes

* add and remove collection resources one at a time ([85eaf70](https://github.com/ManifoldScholar/manifold/commit/85eaf70db92851ef889944699fae91f090bacbba)), closes [#3592](https://github.com/ManifoldScholar/manifold/issues/3592) [#3591](https://github.com/ManifoldScholar/manifold/issues/3591)
* add project-collections redirects ([ac1bd70](https://github.com/ManifoldScholar/manifold/commit/ac1bd70b45eeb852b9cfd13d3764c2ab6f833673))
* apply custom slug when creating a page ([9d06190](https://github.com/ManifoldScholar/manifold/commit/9d061906f5b623cbc13a7876559dadbf1b8aab31)), closes [#3830](https://github.com/ManifoldScholar/manifold/issues/3830)
* **ci:** upgrade Rubygems to 4.1.2 ([e75352f](https://github.com/ManifoldScholar/manifold/commit/e75352fc634f0f689607c4f2b1818d5dbb29284a))
* **client:** disable static file watching in webpack-dev-server ([8efc546](https://github.com/ManifoldScholar/manifold/commit/8efc546ea90007c206f5415df648387726ba480a))
* **client:** handle new RC CRUD failure error codes ([7754aa9](https://github.com/ManifoldScholar/manifold/commit/7754aa9f5ac3a102749588808f874e8b392b1f6b))
* create text added event only on project reference change ([6dc929e](https://github.com/ManifoldScholar/manifold/commit/6dc929ef380d59494cbcf83eb84e60e9c6e86cb3)), closes [#3037](https://github.com/ManifoldScholar/manifold/issues/3037)
* let readers open annotations under their own highlights ([070d5ef](https://github.com/ManifoldScholar/manifold/commit/070d5efd218a15eb3577b9bb26e758a9c698f642)), closes [#3770](https://github.com/ManifoldScholar/manifold/issues/3770)
* open ingestion drawer for section ingest step ([d0a920e](https://github.com/ManifoldScholar/manifold/commit/d0a920ee8e2f2b37c0fd5beee9b51b1d650d04b4))
* rich-text editor insert modal input, focus, and scroll ([982042d](https://github.com/ManifoldScholar/manifold/commit/982042ddecc7d1f02ee47bb935e003140b0dc239))
* send plaintext descriptions for projects and journals ([a96cca5](https://github.com/ManifoldScholar/manifold/commit/a96cca513c9d232143d8d4cbeda0000241d01e93)), closes [#3955](https://github.com/ManifoldScholar/manifold/issues/3955)
* update RubyZip extract and open signatures for v3 ([0729721](https://github.com/ManifoldScholar/manifold/commit/0729721c6ec6937368c84066bf8762e66a04eb09))
* use native dialog for rich-text editor insert modals ([babe889](https://github.com/ManifoldScholar/manifold/commit/babe88937583e50a4a06dffe419cf22d1460acc7))

## [10.0.2](https://github.com/ManifoldScholar/manifold/compare/10.0.1...10.0.2) (2026-12-04)


### Bug Fixes

* skip CSRF check on SAML-POST callback ([f077b93](https://github.com/ManifoldScholar/manifold/commit/f077b939cdc32f87756914bc30df3e7a411e667d))

## [10.0.1](https://github.com/ManifoldScholar/manifold/compare/10.0.0...10.0.1) (2026-12-03)


### Bug Fixes

* **api:** remove nil identity providers from settings payload ([eee0e7a](https://github.com/ManifoldScholar/manifold/commit/eee0e7ae4c44ec81769633555bc992387ebf767f))
* fix ProjectExportations::Perform autoinjected kwargs being overwritten ([049dcc4](https://github.com/ManifoldScholar/manifold/commit/049dcc45bc142b7a7cc18037613eecc4c034bb69))
* fix render loop when joining a reading group ([754c4bc](https://github.com/ManifoldScholar/manifold/commit/754c4bcac4b71600fd79bb29b8b3064dd3656af3))

## [10.0.0](https://github.com/ManifoldScholar/manifold/compare/9.2.11...10.0.0) (2026-12-02)


### ⚠ BREAKING CHANGES

* upgrade react-router from v5 to v7

### Features

* add all collaborators to OAI-PMH records ([f2996db](https://github.com/ManifoldScholar/manifold/commit/f2996dbac1b0f1453a9d44c55b423a363b1fc9a5))
* add color picker; improve theme previews ([75c1489](https://github.com/ManifoldScholar/manifold/commit/75c1489ab79bdf0808c640bd52c711913c06f778))
* add deep-linking API endpoints to client ([461c2ed](https://github.com/ManifoldScholar/manifold/commit/461c2ede12a58f4411ec19d7da791c386b279fdc))
* add expiration to user_group_entitleables ([86ab6c4](https://github.com/ManifoldScholar/manifold/commit/86ab6c4f2bd373e9d9b22aba9fe6d755dafbc4b2))
* add explicit LTI registration support for additional LMSes ([b7bd027](https://github.com/ManifoldScholar/manifold/commit/b7bd02734708b83fb8e987f9da1452e10c8f53bc))
* add extensible support for specific LTI platforms ([fe554e1](https://github.com/ManifoldScholar/manifold/commit/fe554e1a67e29a9e449d475899f1b1b6c8398f70))
* add license field to text ([8d7e994](https://github.com/ManifoldScholar/manifold/commit/8d7e994615387682fa7814c97694b5d14dd03e91))
* add license UI for resources ([ea538cb](https://github.com/ManifoldScholar/manifold/commit/ea538cb263c328da984ac24b0e1ee15f4299de3f))
* add license UI for texts ([1491359](https://github.com/ManifoldScholar/manifold/commit/14913590cdb4114ed93fbe0d923cb2915ce62531))
* add LTI course role and requested resource parsing ([9ace472](https://github.com/ManifoldScholar/manifold/commit/9ace4725158ab4877321ecdcc9c749a0740ce9d7))
* add LTI options to settings ([2369503](https://github.com/ManifoldScholar/manifold/commit/236950390c4f8da3cab03466fd6afcbf4f50116e))
* add Manifold OAI-PMH and directory settings ([d46c460](https://github.com/ManifoldScholar/manifold/commit/d46c460bfee6744af1d812f771157591d461f38c))
* add parent to omniauth redirect params ([e44719d](https://github.com/ManifoldScholar/manifold/commit/e44719d11fbe9f592135819f725bf1e18af35f6f))
* add rake task to refresh OAI records ([931f518](https://github.com/ManifoldScholar/manifold/commit/931f518176ec1f9e0329fe783b25eccb9292ff10))
* allow cross-site LTI auth ([bf2af3e](https://github.com/ManifoldScholar/manifold/commit/bf2af3ed33bffcd3282270ccd3ad9dc0ee815098))
* **api:** add admin LTI registrations endpoints ([61bb6e8](https://github.com/ManifoldScholar/manifold/commit/61bb6e824a2bf5741f4d886a5f81dce8a7629435))
* **api:** add license fields to Resource ([e3fff88](https://github.com/ManifoldScholar/manifold/commit/e3fff88344615e9a3e0cba31293c6f3eb7a600dd))
* **api:** add LTI blocklist; DRY LTI authorization logic ([acf5973](https://github.com/ManifoldScholar/manifold/commit/acf5973ce79fdc502c3ee85bf038fc9d21d633a6))
* **api:** allow project collections to build nested description metadata ([0ae65ae](https://github.com/ManifoldScholar/manifold/commit/0ae65aedec5ffb4906f7393134819d76defeaeb3))
* **api:** quietly noop email requests with no SMTP address ([4f056b4](https://github.com/ManifoldScholar/manifold/commit/4f056b467efefee0ae79f6dd3e592a5236e3469d))
* attempt automatic redirect for LTI auth requests ([5b42626](https://github.com/ManifoldScholar/manifold/commit/5b42626af0f91ba17d07b4adf18f195e32fd6042))
* **auth:** add per-provider account linking toggle ([a3c4027](https://github.com/ManifoldScholar/manifold/commit/a3c402738c0b1c9aca324e3bd0f24af38ec8ae28))
* **auth:** autoconfirm email for omniauth users ([646b8b4](https://github.com/ManifoldScholar/manifold/commit/646b8b45a1a4565bc98b2bd9f9e1ffb33d23b55e))
* **auth:** conditionally create LTI Deployment during registration ([d1c1b97](https://github.com/ManifoldScholar/manifold/commit/d1c1b97ff74eda06d2f7c5b95b6f547099bb5055))
* **auth:** finalize LTI OIDC flow and resource linking ([160499c](https://github.com/ManifoldScholar/manifold/commit/160499c3d156313d84b17f8236969ac27250fbf0))
* **auth:** handle LTI target_link_uri in omniauth strategy and callback ([00b0a33](https://github.com/ManifoldScholar/manifold/commit/00b0a33d82c0dd34f57fedcdb0b86071cdcac18c))
* **auth:** implement LTI JWKS caching ([4310edb](https://github.com/ManifoldScholar/manifold/commit/4310edb5df47e2194d4dd6a3f9412397ed4c2852))
* autoenroll LTI launch users in associated reading group, if exists ([eea2786](https://github.com/ManifoldScholar/manifold/commit/eea27862433056af4a8aeae1d338ecfa02ceb739))
* build allow/blocklist input ([2d237df](https://github.com/ManifoldScholar/manifold/commit/2d237df51f82d3d090924b1ac88b0682390f578f))
* build lti registraions interface ([086304e](https://github.com/ManifoldScholar/manifold/commit/086304e96e931a699ad0f27bd7953acd03e6221c))
* clear stored token after successful submission ([0ed0a69](https://github.com/ManifoldScholar/manifold/commit/0ed0a698a20115d3d9054d4a8226a4c4cbe6e0ed))
* **client:** remove sendmail fields from admin settings ([c2a2d2e](https://github.com/ManifoldScholar/manifold/commit/c2a2d2e87e219afb877be4b7164c5d5ee6899097))
* **collecting:** refactor collecting modal into popover ([a8eb459](https://github.com/ManifoldScholar/manifold/commit/a8eb459047f558fae60346fac8c54c87929bc975))
* find or create LTI deployment records JIT on LTI auth ([bac67e0](https://github.com/ManifoldScholar/manifold/commit/bac67e0078a3be29f95bdbe8cb31bbf575f90984))
* implement account linking for LTI ([6109ec8](https://github.com/ManifoldScholar/manifold/commit/6109ec8dd750bde10bded623e4848eb900d30901))
* implement LTI autodiscovery and registration ([ee947c5](https://github.com/ManifoldScholar/manifold/commit/ee947c587edf3be8b4ac291fa60223d8606b5eb0))
* implement OIDC authentication ([a2b578e](https://github.com/ManifoldScholar/manifold/commit/a2b578e0defab24590f994ed0474cd019d0c9dc3))
* improve entitlement subject UI ([7b79f35](https://github.com/ManifoldScholar/manifold/commit/7b79f351f20bfd4e93591055a3e596b2966ecfef))
* improve journal + project collection discoverability ([d787bed](https://github.com/ManifoldScholar/manifold/commit/d787bedb5878680a9fa1594c0eed35c1bf53e93a))
* **lti:** add LTI Deep Linking context handling ([4f71279](https://github.com/ManifoldScholar/manifold/commit/4f71279c05a58ee28a21bdf5c77f714fbe0a5409))
* **lti:** clean up and finalize LTI DL reading group provisioning and enrollment ([3e5066a](https://github.com/ManifoldScholar/manifold/commit/3e5066afc78f1f5c1ca738c7de12f3467d7d445c))
* **lti:** complete deep linking response flow ([09e1e35](https://github.com/ManifoldScholar/manifold/commit/09e1e35f51005a3d8cdf70b10508339763cc8b73))
* **lti:** create LTI Course context ([d96dc52](https://github.com/ManifoldScholar/manifold/commit/d96dc52b230e022fd6a669701de903d60914b337))
* **lti:** implement deep linking handler ([6da6aaf](https://github.com/ManifoldScholar/manifold/commit/6da6aafdd9952b33ba13a64ac6b10168e427aa70))
* **lti:** implement LTI registration approval flow and state machine ([9c78945](https://github.com/ManifoldScholar/manifold/commit/9c78945fc0cf5cae867be018a2f1a2933e6975b6))
* **lti:** support LTI account linking in client ([158dab4](https://github.com/ManifoldScholar/manifold/commit/158dab45af8854f580f8a6d894c8437385d811b5))
* migrate admin dnd interfaces to pragmatic-drag-and-drop ([edc904d](https://github.com/ManifoldScholar/manifold/commit/edc904d62300c575046e86c2d147849ae0e4244c))
* modernize authorization UX ([000d93e](https://github.com/ManifoldScholar/manifold/commit/000d93e85de847020bf22b9644079fd39f03336a))
* move routes to /lti/deep_linking ([5e4c3c3](https://github.com/ManifoldScholar/manifold/commit/5e4c3c3b2d6939dfd4c5c5bf289152ec85e7f96e))
* new Manifold editor features ([97033ca](https://github.com/ManifoldScholar/manifold/commit/97033ca7d2eba2667f0886ed5502bccdc6c5ba2e))
* persist LTI registrations and deployments ([a8ceb8b](https://github.com/ManifoldScholar/manifold/commit/a8ceb8b0424d6f2ecce283747b29c35a0dc83668))
* port LTI components + search helpers from framework mode ([fd00aa1](https://github.com/ManifoldScholar/manifold/commit/fd00aa12f987803c247e6d44f9eff13bab09b4fa))
* port LTI routes from deep-linking ([7e2c42a](https://github.com/ManifoldScholar/manifold/commit/7e2c42ac667705ae692e63523c653fdaa4b479cb))
* port search refactor from deep-linking ([7fd1aae](https://github.com/ManifoldScholar/manifold/commit/7fd1aae045d6f193c9a35d07c33ca53c834b981e))
* provision reading group (if it doesn't exist) on LTI DL submission ([10f5ae0](https://github.com/ManifoldScholar/manifold/commit/10f5ae003f4dbae35be7a39ecda54f946e19c1d7))
* refactor OAI-PMH inclusion to use declarative class methods ([cb17587](https://github.com/ManifoldScholar/manifold/commit/cb17587f5240f7f3fed5d07f6f1f2d63967740fc))
* resources redesign ([85e5f3d](https://github.com/ManifoldScholar/manifold/commit/85e5f3df2bbd0c700b5e041f2c34d6cae4b6871e))
* set journals as OAI set sources and issues as set links ([cbccf75](https://github.com/ManifoldScholar/manifold/commit/cbccf75e9fa760fe6554f4be399b2d22f100552c))
* support user group entiteables expiration in client ([c50e086](https://github.com/ManifoldScholar/manifold/commit/c50e0862f9567825ba7fec1cd7d028638ef18aa8))
* unify selection + session in single context ([cbd0783](https://github.com/ManifoldScholar/manifold/commit/cbd078368a8e020b1332ceb544c8be9850da89a9))
* update LTI landing copy ([d90e172](https://github.com/ManifoldScholar/manifold/commit/d90e172c0ae7e8565ec72d6fdc1d91230b09c058))
* wire up lti settings ([a46a547](https://github.com/ManifoldScholar/manifold/commit/a46a5478e41c94c687598fbdbe75669da16969e0))
* wire up submission to LMS ([83bc8f3](https://github.com/ManifoldScholar/manifold/commit/83bc8f36c8eeb9a531ff17c3a1af4fc9a664e4c6))


### Bug Fixes

* **a11y:** fix TOS page button contrast ([e3a69e4](https://github.com/ManifoldScholar/manifold/commit/e3a69e4edb173166862a13860f0b30b598bd6673))
* add all LTI redirect types to OAuth route ([dd69cef](https://github.com/ManifoldScholar/manifold/commit/dd69cef2b8b3aa34cb51bba70e70778049fd469a))
* add form markup in reader resource drawer ([88214cc](https://github.com/ManifoldScholar/manifold/commit/88214cc9a90f05157b80c33243fd8379a4e77aa1))
* add license to has_metadata check ([989f4fc](https://github.com/ManifoldScholar/manifold/commit/989f4fca612d17e835e83818902f647ee16ea517))
* add missing reingest page title ([c321843](https://github.com/ManifoldScholar/manifold/commit/c321843d4db609da1a59c3e51521f814f72ba0be))
* address a11y issues in admin routes ([d5f5b63](https://github.com/ManifoldScholar/manifold/commit/d5f5b63109cbf07c778c46d1dd5be14afe14f1b7))
* **admin:** switch top bar color field to color input ([b83aa4a](https://github.com/ManifoldScholar/manifold/commit/b83aa4a25fab28b2b0e1c2432d4ecc30fbb34f1a))
* **api:** exclude journal issues from OAI-PMH projects set ([632df0e](https://github.com/ManifoldScholar/manifold/commit/632df0eb98f4aa8b33d11f4005a55b13fbf25c93))
* backport multi-drawer OutletWithDrawers from framework-mode ([5aaa926](https://github.com/ManifoldScholar/manifold/commit/5aaa926eb3612330da06655a982f17008bb98104))
* convert project-collection Detail to OutletWithDrawers ([5aaa926](https://github.com/ManifoldScholar/manifold/commit/5aaa926eb3612330da06655a982f17008bb98104))
* correct rebase syntax error in journal_serializer ([8aca8c0](https://github.com/ManifoldScholar/manifold/commit/8aca8c0af05d89f5ab28073daa6f96d8ef5bddef))
* ensure alt field isn't cleared too eagerly ([342ca29](https://github.com/ManifoldScholar/manifold/commit/342ca29126390d9132851555aa92c77ac17850c8))
* ensure BodyClass has a single child ([25942ad](https://github.com/ManifoldScholar/manifold/commit/25942adf25654ea74aafbd7af83e93b57b89214c))
* ensure feature preview respects mode toggle ([1ed23ad](https://github.com/ManifoldScholar/manifold/commit/1ed23ad9acf2dee78e288bc5c9d0d83eb46e6473))
* ensure resource collections sort filter uses title ([662655a](https://github.com/ManifoldScholar/manifold/commit/662655a61be32fb03efb3cf318b304ffa91a1f32))
* ensure section tooltip is above next section ([a665d93](https://github.com/ManifoldScholar/manifold/commit/a665d93c120aa0d0881904c77b626c089e883e76))
* fix CSRF and CSP frame ancestor issues in omniauth ([91b8a08](https://github.com/ManifoldScholar/manifold/commit/91b8a0868398eb799c9bf71126ac4b435b19aff8))
* fix header subnav stacking order ([956ba5b](https://github.com/ManifoldScholar/manifold/commit/956ba5be34a926b7ddd8d04f41d69c7b1f68b6cb))
* fix invalid proptype warnings ([a182537](https://github.com/ManifoldScholar/manifold/commit/a18253731a37b2badc02d9bc5f88e956cb981dc3))
* fix OAI-PMH resumption (pagination) ([247e24f](https://github.com/ManifoldScholar/manifold/commit/247e24fa0837d958e0a8a9ea22ce9c4a2c60800a))
* fix resource annotation link handler ([7d54eff](https://github.com/ManifoldScholar/manifold/commit/7d54eff415d934db17862d44fcdbc9121128dd11))
* fix resource caption/description display logic ([e50680f](https://github.com/ManifoldScholar/manifold/commit/e50680f9bed3bdfc8311ce1570937cc80d7e9ddf))
* handle array params in SettingSections ([ed4c114](https://github.com/ManifoldScholar/manifold/commit/ed4c114f63200b6108de6ea57eceb3c71cefa784))
* **header:** guard projects link when library is disabled ([4f955c3](https://github.com/ManifoldScholar/manifold/commit/4f955c3e6dd9eac5fb20fc42b7ec8ab4b47b98d4))
* journals list library nav layout ([9fcff2a](https://github.com/ManifoldScholar/manifold/commit/9fcff2a3594f888d85884cb2f23d4469df559175))
* missing prop on uploaded video variants ([f2b444a](https://github.com/ManifoldScholar/manifold/commit/f2b444a1e2774c5b732d687da87a89685d689335))
* pull correct LTI DL context object from DL callback ([5e716bc](https://github.com/ManifoldScholar/manifold/commit/5e716bc1046f0775ea6a9db020330d5301fde102))
* **reader:** fix history.replace call argument ([2d57c25](https://github.com/ManifoldScholar/manifold/commit/2d57c25c2e6a27bd03891827ae5508746df85b4b))
* **reader:** hydrate resource in annotation dialog ([78767df](https://github.com/ManifoldScholar/manifold/commit/78767df3ab1aa04eb4a1366e1aef8e4cb1212252))
* **reader:** prevent native fragment navigation ([006ed22](https://github.com/ManifoldScholar/manifold/commit/006ed22170da2c9bfc875e551b77a04b01602ee9))
* **reading-groups:** improve archive UX ([e029eaf](https://github.com/ManifoldScholar/manifold/commit/e029eaff9b677bee174fd60cda66fe73249b70a1))
* **reading-groups:** show archived status in admin members list ([213493c](https://github.com/ManifoldScholar/manifold/commit/213493c03ac24ddd1a889d96208633b659d4cca0))
* regression preventing errors not bound to an input from rendering ([651cadc](https://github.com/ManifoldScholar/manifold/commit/651cadc1609cecd1068527c5fa7df21917bf984c))
* regression that reinstated ResourceDetail redux key via rebase ([5a0789c](https://github.com/ManifoldScholar/manifold/commit/5a0789cf8df0fd1a505079c3640f4789b5598ea3))
* reinstate user groups route auth check ([b0c6eb1](https://github.com/ManifoldScholar/manifold/commit/b0c6eb1da76a8fae00d2278dd1063fa06e8c70f2))
* remove constant redux keys from project collection drawers ([285a094](https://github.com/ManifoldScholar/manifold/commit/285a0943116f49b9b84f20f9b305a7a7936f2791))
* remove extra selector bracket ([3a1a24f](https://github.com/ManifoldScholar/manifold/commit/3a1a24f3ed0906edb65721e4bb154093510b5f28))
* remove OCL license type ([771d1e8](https://github.com/ManifoldScholar/manifold/commit/771d1e82532da657ab2ad0e390a4e0d3c474cb64))
* remove rebase artifact ([289c20d](https://github.com/ManifoldScholar/manifold/commit/289c20d708a4e3254a803c0cfb21a8608ecec43e))
* remove remaining migrated useFetch constant redux keys ([5db4521](https://github.com/ManifoldScholar/manifold/commit/5db45217f15755690360bd8e009acaa33c3bf254))
* rename "foreward" collab role to "foreword"; migrate existing ([b66312c](https://github.com/ManifoldScholar/manifold/commit/b66312cf99fa9acaad3d8000881b2895db6340db))
* render allowDownload field based on active type selection ([1ccd27d](https://github.com/ManifoldScholar/manifold/commit/1ccd27df040b367b2b8bb23b95e62ca2ed9c5643))
* replace jsx extensions with js ([069244a](https://github.com/ManifoldScholar/manifold/commit/069244aa5ffb48baaad9cac2f63067530f0678a2))
* **resources:** add null guard to render of image resource while processing ([2a8e009](https://github.com/ManifoldScholar/manifold/commit/2a8e00978a3a5100c33b3d7ecea2cde2f62f4f9b))
* **resources:** fit resource dialogs to content not viewport ([69a691c](https://github.com/ManifoldScholar/manifold/commit/69a691c67e70b04a4507e743c71991de9ed50225))
* **resources:** fix RC slideshow margin bug ([6b7fe4f](https://github.com/ManifoldScholar/manifold/commit/6b7fe4fba6a6bb1ee34016c16d9b301d46bb7cd1))
* **resources:** pass slideshow request key correctly ([083a772](https://github.com/ManifoldScholar/manifold/commit/083a7724a2d7e978c83efd99069cbafdaca352f4))
* **resources:** render formatted resource titles ([366e466](https://github.com/ManifoldScholar/manifold/commit/366e466c3f2f321ea6697f963ae8347e44804d44))
* **resources:** show placeholder when PDF resources have no image ([86b4cc4](https://github.com/ManifoldScholar/manifold/commit/86b4cc4d84746f2b01dad5ee2c434b80288274aa))
* restore OAI record from deletion if appropriate ([40fb423](https://github.com/ManifoldScholar/manifold/commit/40fb4231f02afe7f580a89e89681afcf7ce9d01b))
* resume eager-loaded requests after hydration ([15c55e0](https://github.com/ManifoldScholar/manifold/commit/15c55e0d9ba87db75904f986da45d03bbf77825b))
* rever react-router imports ([32e19b3](https://github.com/ManifoldScholar/manifold/commit/32e19b3cf3907d834e646c9389a069779ded1c1b))
* revert Rack major version upgrade ([5f40685](https://github.com/ManifoldScholar/manifold/commit/5f4068528afa68f19c3487d816f7f0b185cc0e4c))
* **router:** read location from react-router not global ([04f796e](https://github.com/ManifoldScholar/manifold/commit/04f796e0ed97780862ffa7f5a98ff29a9aaf3e42))
* scope reader resource create UI to permitted users ([25600b2](https://github.com/ManifoldScholar/manifold/commit/25600b2e8e77512cad81b76c1f77a4a1df01b8de))
* set UserRow add/remove button label correctly ([7853932](https://github.com/ManifoldScholar/manifold/commit/7853932f420d99817dded3a9612d4445769a82f3))
* show unverified account warning in reader annotation drawers ([48d4896](https://github.com/ManifoldScholar/manifold/commit/48d489600dc4feec687e99c17e371ae3935770dd))
* update admin redirect for /journals/issues ([136bec7](https://github.com/ManifoldScholar/manifold/commit/136bec73643bf0be72e19f5bcc2f39f259b5539f))
* update aria labels for alignment buttons ([a3169da](https://github.com/ManifoldScholar/manifold/commit/a3169daba979bab7aead242d9f021002fea9e995))
* update marker position on text content reflow ([8f5ab7e](https://github.com/ManifoldScholar/manifold/commit/8f5ab7ee929b22065d087c690e7585696b90d573))
* update navigation blocker behavior on form submit ([98bf8a8](https://github.com/ManifoldScholar/manifold/commit/98bf8a8e4ac8693a9bfa06d8ce41cb18fd23923a))
* update structure.sql ([99f1786](https://github.com/ManifoldScholar/manifold/commit/99f178685aaec1c729990249a34473fff401005d))
* various bug fixes + enhancements ([871000c](https://github.com/ManifoldScholar/manifold/commit/871000ce5cd8a1b9b69831b7296c7f109c3dc975))
* various small regressions + behavior improvements ([0db45bb](https://github.com/ManifoldScholar/manifold/commit/0db45bbbddb10dbff6ebe4218992a3e8b41b35cb))


### Miscellaneous Chores

* release 10.0.0-rc-1 ([e5503a8](https://github.com/ManifoldScholar/manifold/commit/e5503a8068ca965b19e8f40ec6c1b40622a39917))


### Code Refactoring

* upgrade react-router from v5 to v7 ([4a5cf43](https://github.com/ManifoldScholar/manifold/commit/4a5cf430abf0858480eb71411273605aac79a862))

## [10.0.0-rc.5](https://github.com/ManifoldScholar/manifold/compare/10.0.0-rc.4...10.0.0-rc.5) (2026-12-02)


### Bug Fixes

* **header:** guard projects link when library is disabled ([146d0c3](https://github.com/ManifoldScholar/manifold/commit/146d0c3bf74b619c833795342f63cab354182f0f))

## [10.0.0-rc.4](https://github.com/ManifoldScholar/manifold/compare/10.0.0-rc.3...10.0.0-rc.4) (2026-11-24)


### Bug Fixes

* **resources:** show placeholder when PDF resources have no image ([c443063](https://github.com/ManifoldScholar/manifold/commit/c44306347c1b518198381884061bab09b889c7c9))
* resume eager-loaded requests after hydration ([7819f6e](https://github.com/ManifoldScholar/manifold/commit/7819f6e29ae721a338da6e884c6722584390f1b4))
* **router:** read location from react-router not global ([8f0c4e4](https://github.com/ManifoldScholar/manifold/commit/8f0c4e4e343bb502f8dc09677b8081d4bf0eb438))

## [10.0.0-rc.3](https://github.com/ManifoldScholar/manifold/compare/10.0.0-rc.2...10.0.0-rc.3) (2026-11-24)


### Bug Fixes

* fix invalid proptype warnings ([d31281e](https://github.com/ManifoldScholar/manifold/commit/d31281e58ec8645f5ee92cf62f718881a5e133e8))
* **reader:** fix history.replace call argument ([dea5ac5](https://github.com/ManifoldScholar/manifold/commit/dea5ac50e87c829cdb98e3165620239d2e30e6b1))
* **reader:** prevent native fragment navigation ([14cd9b1](https://github.com/ManifoldScholar/manifold/commit/14cd9b156030385ddcaab9ef7e75a848b2ab9937))
* **resources:** fit resource dialogs to content not viewport ([f5b3a6f](https://github.com/ManifoldScholar/manifold/commit/f5b3a6fb30fafb9cac634a17ae0c47699ce940f1))
* **resources:** render formatted resource titles ([4444603](https://github.com/ManifoldScholar/manifold/commit/44446035847b73e9cef73e7bd4bdcd4f34cc3d09))
* update marker position on text content reflow ([28c7814](https://github.com/ManifoldScholar/manifold/commit/28c781476399133c24c4ce009b73c55c9f9a498b))

## [10.0.0-rc.2](https://github.com/ManifoldScholar/manifold/compare/10.0.0-rc.1...10.0.0-rc.2) (2026-11-23)


### Bug Fixes

* rename "foreward" collab role to "foreword"; migrate existing ([013e1e0](https://github.com/ManifoldScholar/manifold/commit/013e1e0a670fd3a764558c4b9f6799423ceb4e4a))

## [10.0.0-rc.1](https://github.com/ManifoldScholar/manifold/compare/10.0.0-beta.2...10.0.0-rc.1) (2026-11-20)


### Miscellaneous Chores

* release 10.0.0-rc-1 ([e1c8a05](https://github.com/ManifoldScholar/manifold/commit/e1c8a05a661517c028bf85e85c6ee82a1a44d4a1))

## [10.0.0-beta.2](https://github.com/ManifoldScholar/manifold/compare/10.0.0-beta.1...10.0.0-beta.2) (2026-11-20)


### Features

* add expiration to user_group_entitleables ([3b1c1e4](https://github.com/ManifoldScholar/manifold/commit/3b1c1e4804b6b92962b9201d2ccd4d3e332fb6b1))
* add license field to text ([509d1e7](https://github.com/ManifoldScholar/manifold/commit/509d1e75dcffa79d0d52e609c3afb520d16cb9cf))
* add license UI for resources ([8a785d5](https://github.com/ManifoldScholar/manifold/commit/8a785d5ec2281bcc367de20fae65ddf0f8592ada))
* add license UI for texts ([dc0f796](https://github.com/ManifoldScholar/manifold/commit/dc0f7964d17912b5badb32c844e8be4aeb6e59b6))
* **api:** add admin LTI registrations endpoints ([90d01f0](https://github.com/ManifoldScholar/manifold/commit/90d01f0d1ce3b42ecfe36137e5d3d9c5dd7a23fd))
* **api:** add license fields to Resource ([00f2c74](https://github.com/ManifoldScholar/manifold/commit/00f2c746247d7d67f6bd67c75586e3e72970c96c))
* **api:** add LTI blocklist; DRY LTI authorization logic ([6a43a95](https://github.com/ManifoldScholar/manifold/commit/6a43a957338978971b1fbde2cb4cff1249943322))
* **api:** quietly noop email requests with no SMTP address ([67b37fa](https://github.com/ManifoldScholar/manifold/commit/67b37faeaa32fd3ae421a2e1b4308e938137a7aa))
* **auth:** add per-provider account linking toggle ([ed0fc13](https://github.com/ManifoldScholar/manifold/commit/ed0fc13c4c0579faeec0c25a04e9a4d01d459976))
* build allow/blocklist input ([3fbc3a3](https://github.com/ManifoldScholar/manifold/commit/3fbc3a3ae7e816bf599d9afc92399ce57231e99f))
* build lti registraions interface ([fa2f0f4](https://github.com/ManifoldScholar/manifold/commit/fa2f0f452b178d67f1fde36105ed432c891cca5d))
* **client:** remove sendmail fields from admin settings ([d6da494](https://github.com/ManifoldScholar/manifold/commit/d6da494b0a5177c0cb9706b13b8c2639527c4aad))
* implement account linking for LTI ([6f7ffc1](https://github.com/ManifoldScholar/manifold/commit/6f7ffc1ec15d20b9f94dfe6925afc79f9d6444f3))
* **lti:** implement LTI registration approval flow and state machine ([556a853](https://github.com/ManifoldScholar/manifold/commit/556a8531948aa8c4bcb2974e84cc1c2c9d3e8002))
* **lti:** support LTI account linking in client ([6c7ba30](https://github.com/ManifoldScholar/manifold/commit/6c7ba3051377641e87f8238841e1b082cd4b5f87))
* support user group entiteables expiration in client ([7d7b4f6](https://github.com/ManifoldScholar/manifold/commit/7d7b4f6ffb69a203325dadda1972f72070fc1929))
* wire up lti settings ([3c8e500](https://github.com/ManifoldScholar/manifold/commit/3c8e5004cebad6b0422bd13a96a05f658d4cd7e9))


### Bug Fixes

* add license to has_metadata check ([0bd1182](https://github.com/ManifoldScholar/manifold/commit/0bd118220aa9fc3df903723dd1a972543c60b281))
* handle array params in SettingSections ([7b2c453](https://github.com/ManifoldScholar/manifold/commit/7b2c453d1e7491bf9090a44c0068373099c63901))
* remove OCL license type ([e29d974](https://github.com/ManifoldScholar/manifold/commit/e29d974eb17280ab95149ea2d3fb734fb73edca2))
* update structure.sql ([329db03](https://github.com/ManifoldScholar/manifold/commit/329db03a0f93785742a6f9580c542d9888b846da))

## [10.0.0-beta.1](https://github.com/ManifoldScholar/manifold/compare/10.0.0-beta...10.0.0-beta.1) (2026-11-19)


### Features

* add all collaborators to OAI-PMH records ([c3bf05b](https://github.com/ManifoldScholar/manifold/commit/c3bf05b0bd801f87fe5896bcc97e3fac2c606b68))
* add rake task to refresh OAI records ([9439351](https://github.com/ManifoldScholar/manifold/commit/9439351f5ff6fc0cbbe4d6c8ce82a558a9088001))
* **api:** allow project collections to build nested description metadata ([a2453c2](https://github.com/ManifoldScholar/manifold/commit/a2453c22a08be7a54b93f32c7ecd85f31781e3a6))
* refactor OAI-PMH inclusion to use declarative class methods ([32fd51f](https://github.com/ManifoldScholar/manifold/commit/32fd51f7d98342c69b1e10418704c03a5eac1cd7))
* set journals as OAI set sources and issues as set links ([c49e732](https://github.com/ManifoldScholar/manifold/commit/c49e7323757a920d1f375ea4b0b6714b3808cdc7))


### Bug Fixes

* **api:** exclude journal issues from OAI-PMH projects set ([66a2760](https://github.com/ManifoldScholar/manifold/commit/66a2760041984f05712429d6c2f917fa45b64c17))
* fix header subnav stacking order ([e83fcc8](https://github.com/ManifoldScholar/manifold/commit/e83fcc829a07a3791d9fbedfe4c1f45a3c5ce469))
* fix OAI-PMH resumption (pagination) ([71c2fc4](https://github.com/ManifoldScholar/manifold/commit/71c2fc4af4d972c37af89923639a8eb4650e198d))
* **reader:** hydrate resource in annotation dialog ([3089b3d](https://github.com/ManifoldScholar/manifold/commit/3089b3dc0dbf58dd04a9d01fd6e12400573b2442))
* **reading-groups:** improve archive UX ([e2bcded](https://github.com/ManifoldScholar/manifold/commit/e2bcdedbcec120f9b9527dce31ccbc3585cd63bc))
* **reading-groups:** show archived status in admin members list ([4d67d1e](https://github.com/ManifoldScholar/manifold/commit/4d67d1e27fafab93bfa75181e0414e7f2c4597e6))
* **resources:** add null guard to render of image resource while processing ([03fea90](https://github.com/ManifoldScholar/manifold/commit/03fea90eae9a5473a42c16242ca5c20cef1e8336))
* **resources:** fix RC slideshow margin bug ([7542dc9](https://github.com/ManifoldScholar/manifold/commit/7542dc9311f0c02f381b556d4a958882fa4b491d))
* restore OAI record from deletion if appropriate ([8e95de4](https://github.com/ManifoldScholar/manifold/commit/8e95de4020ebc303474bdc62c6fdceaa45c408ca))

## [10.0.0-beta](https://github.com/ManifoldScholar/manifold/compare/9.2.9...10.0.0-beta) (2026-10-28)

### ⚠ BREAKING CHANGES

* upgrade react-router from v5 to v7

### Features

* add color picker; improve theme previews ([7936990](https://github.com/ManifoldScholar/manifold/commit/79369904e49ba7e8f5fd98063da3e868f8cd8428))
* add deep-linking API endpoints to client ([c8dd62f](https://github.com/ManifoldScholar/manifold/commit/c8dd62f4c7c96817f30a3988ab3d854b0a08c633))
* add explicit LTI registration support for additional LMSes ([79d6e89](https://github.com/ManifoldScholar/manifold/commit/79d6e89c89d0887de892f9af046f6ce5484486c1))
* add extensible support for specific LTI platforms ([8164640](https://github.com/ManifoldScholar/manifold/commit/8164640fec83f5bdfeaef51e29e5640c6eebac06))
* add LTI course role and requested resource parsing ([f553a6d](https://github.com/ManifoldScholar/manifold/commit/f553a6d36a605b9e6df22bf8ebd8e858ae3ca671))
* add LTI options to settings ([dd9a285](https://github.com/ManifoldScholar/manifold/commit/dd9a285195187a56c73c4e95c6af0fd74691d853))
* add Manifold OAI-PMH and directory settings ([456f075](https://github.com/ManifoldScholar/manifold/commit/456f0750485d74f2d5bd22339e030b514f863c2a))
* add parent to omniauth redirect params ([e1e27a1](https://github.com/ManifoldScholar/manifold/commit/e1e27a1cab25095ed4494ea6e5b91f9c47f12591))
* allow cross-site LTI auth ([0586205](https://github.com/ManifoldScholar/manifold/commit/058620511be73842853aefce563bac164b0c8efe))
* attempt automatic redirect for LTI auth requests ([eb29bd3](https://github.com/ManifoldScholar/manifold/commit/eb29bd314371cd67d06e32fc8fae5a3594b2d1e4))
* **auth:** autoconfirm email for omniauth users ([603006d](https://github.com/ManifoldScholar/manifold/commit/603006de3075577b33c7e77bf898625598dd7f2b))
* **auth:** conditionally create LTI Deployment during registration ([2a017cf](https://github.com/ManifoldScholar/manifold/commit/2a017cff5b82330308396122ae0dca4c740b7c4d))
* **auth:** finalize LTI OIDC flow and resource linking ([b24236c](https://github.com/ManifoldScholar/manifold/commit/b24236c3827116fe05950f4bc8ed62b44ba1173c))
* **auth:** handle LTI target_link_uri in omniauth strategy and callback ([87fd790](https://github.com/ManifoldScholar/manifold/commit/87fd790af3a62ef275d4235d6913343826126b76))
* **auth:** implement LTI JWKS caching ([540db23](https://github.com/ManifoldScholar/manifold/commit/540db23a0d2a1ac7864175a5d2df9b65c1a82673))
* autoenroll LTI launch users in associated reading group, if exists ([19af52f](https://github.com/ManifoldScholar/manifold/commit/19af52fb2a760cdc0c6f8d05c325e850d8aeaa38))
* clear stored token after successful submission ([0cd129b](https://github.com/ManifoldScholar/manifold/commit/0cd129b00ce282a5e75cffe05562cb53355abc24))
* **collecting:** refactor collecting modal into popover ([2ed2ac1](https://github.com/ManifoldScholar/manifold/commit/2ed2ac1b8a9319f64b977aa9b5d19ed5ad405b89))
* find or create LTI deployment records JIT on LTI auth ([1103480](https://github.com/ManifoldScholar/manifold/commit/1103480a4b283f36dfc3fa235df452de3f3b911a))
* implement LTI autodiscovery and registration ([9391d2e](https://github.com/ManifoldScholar/manifold/commit/9391d2e6d2e21b9bb952b2a7dcc7356a2761649f))
* implement OIDC authentication ([d57349d](https://github.com/ManifoldScholar/manifold/commit/d57349de8fb32898cc8dd229483c472bfe0e4d5c))
* improve entitlement subject UI ([bc1e1de](https://github.com/ManifoldScholar/manifold/commit/bc1e1de39a45098708b666d6ac4740f7394cf258))
* improve journal + project collection discoverability ([cd1885e](https://github.com/ManifoldScholar/manifold/commit/cd1885efb0a614cb2eb2ddced8e828cfa462f502))
* **lti:** add LTI Deep Linking context handling ([2eb3ead](https://github.com/ManifoldScholar/manifold/commit/2eb3ead2911e242e4ead12e82e8b322f2f345f11))
* **lti:** clean up and finalize LTI DL reading group provisioning and enrollment ([1026510](https://github.com/ManifoldScholar/manifold/commit/1026510e70234e2687af68786b1efe2966044ec2))
* **lti:** complete deep linking response flow ([f29a542](https://github.com/ManifoldScholar/manifold/commit/f29a542f14ba13cd4b8eaddb5c1523a1fde81bf3))
* **lti:** create LTI Course context ([4c953af](https://github.com/ManifoldScholar/manifold/commit/4c953af033a809f807c3ef9fec877788c386cc20))
* **lti:** implement deep linking handler ([4081072](https://github.com/ManifoldScholar/manifold/commit/4081072a9b7e5ac0ec663924e24fea935222157d))
* migrate admin dnd interfaces to pragmatic-drag-and-drop ([5c92873](https://github.com/ManifoldScholar/manifold/commit/5c928733830422bae46fe3e63edb060bea699b15))
* modernize authorization UX ([5800559](https://github.com/ManifoldScholar/manifold/commit/58005591eac59ee0848d10f69190e92bdfbcf2ff))
* move routes to /lti/deep_linking ([64d8c15](https://github.com/ManifoldScholar/manifold/commit/64d8c15a14157a7f3346653269e96008c8bb49e7))
* new Manifold editor features ([12a5bd4](https://github.com/ManifoldScholar/manifold/commit/12a5bd415a534763e3e54a9c76b2e8033019d6eb))
* persist LTI registrations and deployments ([156ca51](https://github.com/ManifoldScholar/manifold/commit/156ca51ffc1f88de60f4a6d9d8407a01c7bdf539))
* port LTI components + search helpers from framework mode ([e47994d](https://github.com/ManifoldScholar/manifold/commit/e47994d1e65d74a391e9d585d3e1bcbdc6904d5a))
* port LTI routes from deep-linking ([35a843f](https://github.com/ManifoldScholar/manifold/commit/35a843f16027553afef38896da1c1ecc17c76a3c))
* port search refactor from deep-linking ([3ef2558](https://github.com/ManifoldScholar/manifold/commit/3ef25587b7f37c6f80317f005ee807a0766382c2))
* provision reading group (if it doesn't exist) on LTI DL submission ([1c5feb2](https://github.com/ManifoldScholar/manifold/commit/1c5feb29bec17be32b8479da68b03a4d0272a49c))
* resources redesign ([ee8e20b](https://github.com/ManifoldScholar/manifold/commit/ee8e20ba748150c19ffb242706e9a2e67f0727cd))
* unify selection + session in single context ([88a46fb](https://github.com/ManifoldScholar/manifold/commit/88a46fbff7b81782b604e00d4a63f50e97d2467e))
* update LTI landing copy ([9c83972](https://github.com/ManifoldScholar/manifold/commit/9c839720e42516f7264531ae99bd538772a7087a))
* wire up submission to LMS ([fb4aadc](https://github.com/ManifoldScholar/manifold/commit/fb4aadc017a768bf6a95a3bf80cae87045fa97eb))


### Bug Fixes

* **a11y:** fix TOS page button contrast ([49be039](https://github.com/ManifoldScholar/manifold/commit/49be03974316826c99e42c5a447ba0b4e37f97c1))
* add all LTI redirect types to OAuth route ([d2fce2e](https://github.com/ManifoldScholar/manifold/commit/d2fce2e3e02846aa4fc8e1ba6a55bfc142931c2d))
* add form markup in reader resource drawer ([f89b258](https://github.com/ManifoldScholar/manifold/commit/f89b25839a100a4475466549e787940dc8095452))
* add missing reingest page title ([26a7575](https://github.com/ManifoldScholar/manifold/commit/26a75752eba36747d3cf0f9bfe5a72a92c3eab51))
* address a11y issues in admin routes ([09e3696](https://github.com/ManifoldScholar/manifold/commit/09e3696efa42ea0c3efac607729b04a86f2388d2))
* **admin:** switch top bar color field to color input ([dfeec04](https://github.com/ManifoldScholar/manifold/commit/dfeec04fb2da1175fab3ae1c703634c82ba6c902))
* backport multi-drawer OutletWithDrawers from framework-mode ([7b576db](https://github.com/ManifoldScholar/manifold/commit/7b576dbf5184e66f87d16f73ef15b81694ef81c7))
* convert project-collection Detail to OutletWithDrawers ([7b576db](https://github.com/ManifoldScholar/manifold/commit/7b576dbf5184e66f87d16f73ef15b81694ef81c7))
* correct rebase syntax error in journal_serializer ([179551d](https://github.com/ManifoldScholar/manifold/commit/179551d50a3d7304f502ca3b6e89b0187ebf1091))
* ensure alt field isn't cleared too eagerly ([91615d4](https://github.com/ManifoldScholar/manifold/commit/91615d48b68627cea38d68203b8aec11de804a37))
* ensure BodyClass has a single child ([5c7003e](https://github.com/ManifoldScholar/manifold/commit/5c7003ea9ec83a20a3726f0390b8763c6b5c8641))
* ensure feature preview respects mode toggle ([70e2939](https://github.com/ManifoldScholar/manifold/commit/70e2939ed6e24ba13f95a43794cbef3b30486c1f))
* ensure resource collections sort filter uses title ([190b391](https://github.com/ManifoldScholar/manifold/commit/190b391ccfcdd2a410546745b902862ac22fb90d))
* ensure section tooltip is above next section ([3e418a1](https://github.com/ManifoldScholar/manifold/commit/3e418a194bf9b84fadd42ab38f8f77bfed952c6c))
* fix CSRF and CSP frame ancestor issues in omniauth ([536e378](https://github.com/ManifoldScholar/manifold/commit/536e378e8cacfb1701f79e08745767ebf3471662))
* fix RC slideshow pagination dispatch error ([55bf7a3](https://github.com/ManifoldScholar/manifold/commit/55bf7a31b067def10b2231d6c9383c38123363e7))
* fix resource annotation link handler ([d8c5c11](https://github.com/ManifoldScholar/manifold/commit/d8c5c11c662c43a88eb238203556b06b5294d0e2))
* fix resource caption/description display logic ([04981dd](https://github.com/ManifoldScholar/manifold/commit/04981dde9f4ef8f8b04fdddcff0bc85dec6648ee))
* journals list library nav layout ([f6d43f6](https://github.com/ManifoldScholar/manifold/commit/f6d43f662f9e0dee7372e4e4bc8014809b955c09))
* missing prop on uploaded video variants ([a8862ff](https://github.com/ManifoldScholar/manifold/commit/a8862ffc54e797469fd21c816c582e98e26b496d))
* pull correct LTI DL context object from DL callback ([fb43051](https://github.com/ManifoldScholar/manifold/commit/fb4305101a3beb9a466816f0fd7b2604461b6026))
* regression preventing errors not bound to an input from rendering ([5292428](https://github.com/ManifoldScholar/manifold/commit/52924284b0d151eba103f3374d8221da68749713))
* regression that reinstated ResourceDetail redux key via rebase ([82ba832](https://github.com/ManifoldScholar/manifold/commit/82ba832420cc3f9043a92c6b6a717c4054f333bf))
* reinstate user groups route auth check ([16ad495](https://github.com/ManifoldScholar/manifold/commit/16ad495bf8f77a20938d98afc3d162de30609b31))
* remove constant redux keys from project collection drawers ([0b1865a](https://github.com/ManifoldScholar/manifold/commit/0b1865a99aada9baf9de63a5c8831f9cd8fae58b))
* remove extra selector bracket ([277a602](https://github.com/ManifoldScholar/manifold/commit/277a6022798a938bc2939a243b85c2bc5b76e6a0))
* remove rebase artifact ([c347ac7](https://github.com/ManifoldScholar/manifold/commit/c347ac7118f852286348b40c10a9dbf37542bd3f))
* remove remaining migrated useFetch constant redux keys ([4e7a45c](https://github.com/ManifoldScholar/manifold/commit/4e7a45c3cbb8cbd7c4bbad42e56d9f64041fe089))
* render allowDownload field based on active type selection ([7790f41](https://github.com/ManifoldScholar/manifold/commit/7790f41bf28c3301992e3fa1aa94fe44a177d7d0))
* replace jsx extensions with js ([e83c9ef](https://github.com/ManifoldScholar/manifold/commit/e83c9efa773f6686eff6a1c6cc2d2d4fb4819624))
* **resources:** pass slideshow request key correctly ([1b50576](https://github.com/ManifoldScholar/manifold/commit/1b5057632cb3e82ce4e531b53df0ea67fffba94a))
* rever react-router imports ([7681751](https://github.com/ManifoldScholar/manifold/commit/76817516c96c526765b71937ac4145ccd1eb2dcf))
* revert Rack major version upgrade ([d804298](https://github.com/ManifoldScholar/manifold/commit/d804298eb0a0669d647cc60ae5da4a73b17cf309))
* scope reader resource create UI to permitted users ([427b939](https://github.com/ManifoldScholar/manifold/commit/427b939bdbc405954508d4acacaaebd4693f4962))
* set UserRow add/remove button label correctly ([f24bab6](https://github.com/ManifoldScholar/manifold/commit/f24bab64fe651cdfc63a16c765bc52f4c4169210))
* show unverified account warning in reader annotation drawers ([8b1b445](https://github.com/ManifoldScholar/manifold/commit/8b1b445d6a9ca9f74af1002e663f8dc143226f4b))
* update admin redirect for /journals/issues ([8360dc4](https://github.com/ManifoldScholar/manifold/commit/8360dc4bf123bfb8beacd4bda377b59c81fc4035))
* update aria labels for alignment buttons ([4ddf4f0](https://github.com/ManifoldScholar/manifold/commit/4ddf4f0a394584540ca60efca5f0ec95cf17d2c9))
* update navigation blocker behavior on form submit ([4b416fe](https://github.com/ManifoldScholar/manifold/commit/4b416fef39edda3030cb3a551cf80961c01c68b7))
* various bug fixes + enhancements ([738f3f7](https://github.com/ManifoldScholar/manifold/commit/738f3f76c7993118bce7bf3d749c1676a34a7817))
* various small regressions + behavior improvements ([bb20b6e](https://github.com/ManifoldScholar/manifold/commit/bb20b6e97e940805fe9597f8dfddb9a806ccf6f4))


### Code Refactoring

* upgrade react-router from v5 to v7 ([6404407](https://github.com/ManifoldScholar/manifold/commit/6404407014cc1c785fa397b2afd71d3de33e4454))


## [9.2.11](https://github.com/ManifoldScholar/manifold/compare/9.2.10...9.2.11) (2026-11-19)

* **api:** upgrade to Ruby 3.4.13 ([725522e](https://github.com/ManifoldScholar/manifold/commit/725522ed7cf8c1b4ad5152665f85c33dbff99794))


## [9.2.10](https://github.com/ManifoldScholar/manifold/compare/9.2.9...9.2.10) (2026-11-12)


### Bug Fixes

* fix RC slideshow pagination dispatch error ([55bf7a3](https://github.com/ManifoldScholar/manifold/commit/55bf7a31b067def10b2231d6c9383c38123363e7))
* scope useFetch loop guard to a time window ([5563a42](https://github.com/ManifoldScholar/manifold/commit/5563a429da6f0bf26e15da739463d2d09080d601))
* ensure select elements are visible ([5c7ff0f](https://github.com/ManifoldScholar/manifold/commit/5c7ff0f4f3be3e19dd879d806573d75656623995))
* **reader:** correctly derive iframe and video aspect ratio ([6e19951](https://github.com/ManifoldScholar/manifold/commit/6e199517a066d4148aa6f9e6796782d59b679d2f))

## [9.2.10-rc.2](https://github.com/ManifoldScholar/manifold/compare/9.2.10-rc.1...9.2.10-rc.2) (2026-11-12)


### Bug Fixes

* ensure select elements are visible ([5c7ff0f](https://github.com/ManifoldScholar/manifold/commit/5c7ff0f4f3be3e19dd879d806573d75656623995))

## [9.2.10-rc.1](https://github.com/ManifoldScholar/manifold/compare/9.2.10-rc...9.2.10-rc.1) (2026-11-05)


### Bug Fixes

* scope useFetch loop guard to a time window ([5563a42](https://github.com/ManifoldScholar/manifold/commit/5563a429da6f0bf26e15da739463d2d09080d601))

## [9.2.10-rc](https://github.com/ManifoldScholar/manifold/compare/9.2.9...9.2.10-rc) (2026-10-29)


### Bug Fixes

* fix RC slideshow pagination dispatch error ([55bf7a3](https://github.com/ManifoldScholar/manifold/commit/55bf7a31b067def10b2231d6c9383c38123363e7))

## [9.2.9](https://github.com/ManifoldScholar/manifold/compare/9.2.9-rc.1...9.2.9) (2026-10-15)


### Features

* change resource lists to display alphabetically by default ([402d8ec](https://github.com/ManifoldScholar/manifold/commit/402d8ec042fd91a0b7c38c4cd71a066cb63a8834))


### Miscellaneous Chores

* release 9.2.9 ([8c7a9b5](https://github.com/ManifoldScholar/manifold/commit/8c7a9b54dd976cc7e80f871fedf603d58d9c426c))

## [9.2.9-rc.1](https://github.com/ManifoldScholar/manifold/compare/9.2.9-rc...9.2.9-rc.1) (2026-10-13)


### Bug Fixes

* proxy robots.txt request ([592d900](https://github.com/ManifoldScholar/manifold/commit/592d900f7a2aaf0aaf6921d4ec74acf70a54a448))

## [9.2.9-rc](https://github.com/ManifoldScholar/manifold/compare/9.2.8...9.2.9-rc) (2026-10-12)


### Bug Fixes

* replace minio with seaweedfs in dev ([870f843](https://github.com/ManifoldScholar/manifold/commit/870f84320d1bcd85016f42d19b39580f7c30152d))
* update pinned seaweedfs version ([1dc179b](https://github.com/ManifoldScholar/manifold/commit/1dc179b8f5a69387557fcad4b168459c7a96c800))

## [9.2.8](https://github.com/ManifoldScholar/manifold/compare/9.2.7...9.2.8) (2026-09-21)


### Bug Fixes

* check name safety of extracted files; skip on failure ([0a657ae](https://github.com/ManifoldScholar/manifold/commit/0a657aeba8398daf4e32c969836935da79243ef8))

## [9.2.7](https://github.com/ManifoldScholar/manifold/compare/9.2.6...9.2.7) (2026-09-18)


### Bug Fixes

* fix resource sort order UX ([653ae1f](https://github.com/ManifoldScholar/manifold/commit/653ae1fe5bbaec192a9e783e08d3ab8204c4ee40))
* give annotation lists a default sort order ([5f30237](https://github.com/ManifoldScholar/manifold/commit/5f30237bacfc9456fd40aedd25e7dad4885adf3a))
* pass keyword options to Dry::Initializer operations and errors ([6e667c2](https://github.com/ManifoldScholar/manifold/commit/6e667c26258e4b7139ccdcb8a140b6a141d315b6))
* set min gap between analytics chart ticks ([8a807f4](https://github.com/ManifoldScholar/manifold/commit/8a807f42098b7c73e8db8acb8b342e183b6bc198))

## [9.2.6](https://github.com/ManifoldScholar/manifold/compare/9.2.5...9.2.6) (2026-09-15)


### Bug Fixes

* move API request params to body ([2d306a2](https://github.com/ManifoldScholar/manifold/commit/2d306a26e6376736e11ff256b1c0509521337486))

## [9.2.5](https://github.com/ManifoldScholar/manifold/compare/9.2.4...9.2.5) (2026-08-25)


### Bug Fixes

* **api:** remove repeated inclusion of cookie middleware ([cd3a31b](https://github.com/ManifoldScholar/manifold/commit/cd3a31baa83fa20095cee46d9e98340ddea8b5b9))

## [9.2.4](https://github.com/ManifoldScholar/manifold/compare/9.2.3...9.2.4) (2026-08-20)


### Bug Fixes

* allow authors/editors to make resource annotations ([e207319](https://github.com/ManifoldScholar/manifold/commit/e207319cca7534faf1aaba856ec944b5c56a1d66))
* do not submit spam checks for verified users ([edd444c](https://github.com/ManifoldScholar/manifold/commit/edd444cd8e6ab3a8a997ff890938e0a7b102fde3))

## [9.2.3](https://github.com/ManifoldScholar/manifold/compare/9.2.2...9.2.3) (2026-08-13)


### Bug Fixes

* recalculate text fingerprint on text section or stylesheet change ([33d65c3](https://github.com/ManifoldScholar/manifold/commit/33d65c371b4b531665f41df33ad0e205af195fad))

## [9.2.2](https://github.com/ManifoldScholar/manifold/compare/9.2.1...9.2.2) (2026-07-16)


### Bug Fixes

* clean up ingestion tempfiles proactively ([fbf31e7](https://github.com/ManifoldScholar/manifold/commit/fbf31e7b49a4400caf3336271a24ee27cd68f1ad))
* do not check trusted user input for spam ([91396d0](https://github.com/ManifoldScholar/manifold/commit/91396d0a7989213cbc746539b1f5bace6579184e))

## [9.2.1](https://github.com/ManifoldScholar/manifold/compare/9.2.0...9.2.1) (2026-07-09)


### Bug Fixes

* adjust see all logic on project collection homepage blade ([dd9c233](https://github.com/ManifoldScholar/manifold/commit/dd9c2331c48b735ce7f2f04a9a8c8b0b737fc5ff))
* match admin project list collaborator names to frontend ([ab2cbf4](https://github.com/ManifoldScholar/manifold/commit/ab2cbf44349e4f0ae034270a7aa8d8e6a7179d43))
* pin swagger react version to 18.3 ([e043228](https://github.com/ManifoldScholar/manifold/commit/e043228c61a129655b7536297d62f50dceb5305c))

## [9.2.0](https://github.com/ManifoldScholar/manifold/compare/9.1.0...9.2.0) (2026-07-02)


### Features

* add fallback direct download for Google Doc ingestion ([8839897](https://github.com/ManifoldScholar/manifold/commit/883989735df98ebf17ef8624cfa395d81c90bd7e))


### Bug Fixes

* DRY and fix MIME and extension check for image detection ([d712288](https://github.com/ManifoldScholar/manifold/commit/d712288f5808ac2616a659e30dcc87007d429dae))
* preserve cover image and ingestion source original filenames ([b7098ab](https://github.com/ManifoldScholar/manifold/commit/b7098abbd5b088b04d2b43c9296ba016faa046ac))

## [9.1.0](https://github.com/ManifoldScholar/manifold/compare/9.0.2...9.1.0) (2026-06-29)


### Features

* add enforce canonical domain mechanism to client ([5090a17](https://github.com/ManifoldScholar/manifold/commit/5090a17c3fbe3cf6aa89f662e4d179054373d307))


### Bug Fixes

* only load necessary collection projects on home page ([0da4b24](https://github.com/ManifoldScholar/manifold/commit/0da4b2441cbff8278103b8cb7c7b52aa0c38bcc2))

## [9.0.2](https://github.com/ManifoldScholar/manifold/compare/9.0.1...9.0.2) (2026-06-18)


### Bug Fixes

* add withOptionalRouter hoc ([8b684e5](https://github.com/ManifoldScholar/manifold/commit/8b684e5a4719d35e8441326a254b2a8d4dc34382))
* ensure project restricted access errors persist across multiple failed fetches ([03068c1](https://github.com/ManifoldScholar/manifold/commit/03068c1c6134009cc43b0c234daf1f3aa94e23a2))
* improve project restricted notification display in standalone mode ([8c01c0b](https://github.com/ManifoldScholar/manifold/commit/8c01c0b28c1e60cc4e001fb893b96bd96dd1e7dd))
* show first 3 ordered collaborators on project thumbnails ([fd5665c](https://github.com/ManifoldScholar/manifold/commit/fd5665c6138798f320b6c8546aec6e52c36674db))

## [9.0.1](https://github.com/ManifoldScholar/manifold/compare/9.0.0...9.0.1) (2026-06-11)


### Bug Fixes

* add instructions + correct UI for user group entitlements on entity access pages ([9e429e0](https://github.com/ManifoldScholar/manifold/commit/9e429e09e7d0eb2f21eff4ae40cab340866e380d))
* add maker full name to collaborator; show in project hero ([762309a](https://github.com/ManifoldScholar/manifold/commit/762309af8cb4daf1da2137f5df291c27d06dacae))
* use full url for video track ([07fa613](https://github.com/ManifoldScholar/manifold/commit/07fa613a85b74fd21d181a293b57a4ee08ebabde))
