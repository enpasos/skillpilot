import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  lstatSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  publicationFiles,
  validateClaudePluginPackage,
} from "../ai/claude/plugin/skillpilot-coach-v1/check-package.mjs";
import {
  buildClaudePluginPackage,
} from "../ai/claude/plugin/skillpilot-coach-v1/build-package.mjs";

const defaultRepositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pluginRoot = "ai/claude/plugin/skillpilot-coach-v1";
const releaseRoot = `${pluginRoot}/release`;
const historicalReleaseRoot = `${releaseRoot}/history`;
const connectorContractBaselinePath =
  "ai/claude/connector-v1/release/contract-baseline.json";
// The published name since 1.2.0; the dossiers through 1.1.16 under release/history
// keep the earlier name skillpilot-coach-v1 and the endpoint served before the cutover,
// the dossiers of 1.2.0 and 1.2.1 the current name.
const expectedPluginIdentity = "skillpilot-coach";
const expectedPluginVersion = "1.2.2";
const archiveLabel = `${expectedPluginIdentity}.plugin`;
const expectedHistoricalReleaseFiles = new Map([
  ["1.2.1/contract-baseline.json", "e6bc39cb4254c73abac4e085b358c19133307cb7fedc848d6e09cd54c1c80ef0"],
  ["1.2.1/direct-install-beta.json", "7c5d250cb4598a78e7f3ef79e17515a5a00ba384da2f1c1e9f5c067cc58c5eab"],
  ["1.2.1/evidence-manifest.json", "1c068cf48627e20d617e26a397c713a473a1c80135ae1b0bdf85380bf9afb311"],
  ["1.2.1/lifecycle.json", "d08d491bbfaca1cb667114806274ad81f65adec84847a38c9a6dd83bb0cfd5cf"],
  ["1.2.1/marketplace-publication.json", "6bf945492662abe9009e354478da02f85dadf2c5e7a1a0dea92711742464ad6f"],
  ["1.2.1/release-gates.json", "3539da9ee96433d9b10b8f5f5d52bcbfe8298204b899c4b34b81c27716aed80d"],
  ["1.2.1/support-readiness-drill.template.md", "94a574d9bb3a704c5c5d87d83271a7e78e1e13978f482fecb39178cd644811f1"],
  ["1.2.0/contract-baseline.json", "d390b46ee33cbf7963fd2d89764d233d6e62b8ead7561e1c96302d54df6b829a"],
  ["1.2.0/direct-install-beta.json", "32ff2c32b6dd1b4ad33f664306362f25a8313f4a27d62160e9fbe1d233af6717"],
  ["1.2.0/evidence-manifest.json", "238c9fd31b9a22faf158812201e5db45d16a8696e67a672645269d44e905903d"],
  ["1.2.0/lifecycle.json", "5ba58eff1cfdc6ab5c7685bde6996306df6581a48bf3fb04f9e7d994db76a0a8"],
  ["1.2.0/marketplace-publication.json", "9956c7c0a0cedc8b2b2813c98fceef24540f763550c27b15824ced43da337be4"],
  ["1.2.0/release-gates.json", "78a1239f165499664678e6485f84393c332b62427f9ef720d32b14c4c1c81a15"],
  ["1.2.0/support-readiness-drill.template.md", "c5006d76a0a8cd36cc26a951c18fc2cbe7b39f0774d08fa41d93dc6bc6700a76"],
  ["1.1.16/contract-baseline.json", "5843385bec0734afd701b6a5b5e3ba33f45763c0508f5d85fc6a1b867a9f5f56"],
  ["1.1.16/direct-install-beta.json", "d76f6ef67c6e661a1307a068b2c938ae66af774758e96edffcc8cb4f299d88a9"],
  ["1.1.16/evidence-manifest.json", "4465f056f0504a54b6bbc70e1ce56cab31f6fb3cf37fea8a7fbabc16320ad38d"],
  ["1.1.16/lifecycle.json", "9335a88b63045760c0d78bab50ee5af52ee5a63d6b3da1338cfe6ac9de579d63"],
  ["1.1.16/marketplace-publication.json", "4a922d639c7c7b7ecf94d25a75839edfc17c8654a44979c37e1d23e4c87f37f5"],
  ["1.1.16/release-gates.json", "fbbf0bf5dc1470b23b247d61f10f034ab9dbb6f344b516d00c2b55223b77de3a"],
  ["1.1.16/support-readiness-drill.template.md", "f00c46f66dc61ec73c13a8c4aebd9727af172b17db20d2933bd604d5f397c494"],
  ["1.1.15/contract-baseline.json", "c33d0dfc52c283773d88af09d833fa98f40fcc75e575718e78471c4f5b22e2b5"],
  ["1.1.15/direct-install-beta.json", "e251c771ed8c03b5b923842bea380ab79e4ad7e558c510644a8c1afda6150921"],
  ["1.1.15/evidence-manifest.json", "a17f238f83e4563583de76e5d3082ffe9c88f0b8b39e20e05f4eb67ef3732928"],
  ["1.1.15/lifecycle.json", "157a881cb3f3186b9294c639f751dc76b2c4d9629750396f6deacff52aa1868f"],
  ["1.1.15/marketplace-publication.json", "7b8624ffca43f52e439006f50365688e68294f78ee54c3b8530a9a447cdf7367"],
  ["1.1.15/release-gates.json", "2a390e2fed1c5c8512265f129637c7c92744367d3922c6ac0acb70b3c4d99411"],
  ["1.1.15/support-readiness-drill.template.md", "3a53997ac888f8446e7a2a6637e53487fa1f43bf5101ac3b2aaa31b64fa5503d"],
  ["1.1.14/contract-baseline.json", "b4854d650c34009bed776e26d25ccf23d0eab8bc75180208e5ab1c3e13461a7f"],
  ["1.1.14/direct-install-beta.json", "3566965ed2328da666685652294ea296c61858e3ea1fa6355f401a05d3a07582"],
  ["1.1.14/evidence-manifest.json", "146dd221d937cf4034271c0b4b4095d44749c961cd8a24af6b9afd102ba7f3dd"],
  ["1.1.14/lifecycle.json", "c15aca77c4ff38c7f60bd77aaec3118a4055fa6e45fa648c926777ff15f9d3b2"],
  ["1.1.14/marketplace-publication.json", "b3aeae0a05f0bc96bb8380d072c9cf751e015380d60f05823d43fe7a5c07511a"],
  ["1.1.14/release-gates.json", "58f82d3462a05d7d5d5ede1e286f36004c37c1703ae0376b00f435a14da64f92"],
  ["1.1.14/support-readiness-drill.template.md", "8a5c1b6a3da74dd818cd1f8b6bfc4d05321c54df55bf1f83bb262fc5b486c438"],
  ["1.1.13/contract-baseline.json", "b4fa75d2a287ad8d160d928ee3b84d926256835e2a61ca6994f215b152e57814"],
  ["1.1.13/direct-install-beta.json", "20b541a342ad3964aaf389e829eaedc826f77bbcaa79a00fc3ef082e93859491"],
  ["1.1.13/evidence-manifest.json", "06a93b8d4d2af8db0cbfa89b76e9fff21fd9abc57a395cf97807401112ea1fce"],
  ["1.1.13/lifecycle.json", "a266db56764579eb77ddbc01e0cc9aa68c6bc897a72aefdf417987711d7bc09e"],
  ["1.1.13/marketplace-publication.json", "073c0c03e37e1d924e8cd02eb8645adef2da9e7dbd8d4711e3c194a941844a7c"],
  ["1.1.13/release-gates.json", "e8778a3346abe5039cbccb8c928be534ea6727880b22de5003fec71ca163cd33"],
  ["1.1.13/support-readiness-drill.template.md", "281f736fb72218f60168a702834eaa26e0d6534a9f3c9c16a44b74649afd8039"],

  ["1.1.12/contract-baseline.json", "6ba51abe4f89ecc8f338a789c348af4c7053e6df1c227fa3c1335efc3b52071e"],
  ["1.1.12/direct-install-beta.json", "95c02a9d99a191b408049ee004a33676df6a0b3f099436602ca39ce919f68c28"],
  ["1.1.12/evidence-manifest.json", "15e03a1cdc8e08c9519fdfb5c618c2e459e8e03711f2837aae2772032d491649"],
  ["1.1.12/lifecycle.json", "9db301d8878c82d29575c4c3f013310e1f5c68afa41b56999e770d0c8efacfdd"],
  ["1.1.12/marketplace-publication.json", "6c660e4df0271fe958f16cb89d7661ebd615aa65eb0e19f9d4de284654668034"],
  ["1.1.12/release-gates.json", "4553bc42fc55390b3c67dfe6c9acdb7d0d5983cad316bf5b209884e0ef81bd12"],
  ["1.1.12/support-readiness-drill.template.md", "3c7b6b533d9388a1ae48f26f71947e7dcec50ac017a3e75290ca4d2c6ef9a6b0"],

  ["1.1.11/contract-baseline.json", "2c575e08968f861a85fb137d3d43ab8cb5dc42f9b66ceb5c07c64593ba49bab4"],
  ["1.1.11/direct-install-beta.json", "ceab622317c414ae4009bf37a24fb9f84b8ae0ec09d818254bf2b2a148c7a3fe"],
  ["1.1.11/evidence-manifest.json", "d29d19ed917a2470a4421204a4183e621d53a898c86eb7c1bc9522d1d9329747"],
  ["1.1.11/lifecycle.json", "dd03d387bf8fb18150f3adef74ec043b70bbf219cdf9a2930a4abe5478e046a3"],
  ["1.1.11/marketplace-publication.json", "86ca08ff2bb2fbd6d4da4192f0e23dab6e5f911217a5e691d197202eaea5a8cc"],
  ["1.1.11/release-gates.json", "c7d3af8b3fdd1082abd30b2919c96d2765a3ce53343e344673090f2b166a2827"],
  ["1.1.11/support-readiness-drill.template.md", "ea37db53e3f74fe793e362617f7c029e4f04d442e2bea2ede1fadf5100de347e"],
  ["1.1.10/contract-baseline.json", "f57950a2ea6c0e6f67059486a537a91055776127196fb06d35426d2494439ae5"],
  ["1.1.10/direct-install-beta.json", "f190d88010a9f7795999c1e90e7dd221f4a213ece495830918e2c61e5c67bee4"],
  ["1.1.10/evidence-manifest.json", "8d6bb110a682613b0eec13b55158b03cac23f2e78bb720bc2323d7131ec6157b"],
  ["1.1.10/lifecycle.json", "9d0300d936dc82d5e5b9082f4d5f51d2404ae8b4eb9e83d2978ee6bd5ab0a48f"],
  ["1.1.10/marketplace-publication.json", "0441d001adeaaa3b876a3e1286427b58b66d802af0ce35e58ee37c3cb249f58d"],
  ["1.1.10/release-gates.json", "7a0d4e6a099db010f7c7f297e74bc99309331344bda002c7a5de400bfa271253"],
  ["1.1.10/support-readiness-drill.template.md", "690810d0feed657de0d3c60d90780fc5e212ca5ee815da5b795f70bb2ff6a0ee"],
  ["1.1.9/contract-baseline.json", "c3dd3b002e1d22627c46df79463fd36758d181b1dc52e173ce1cf34c91782500"],
  ["1.1.9/direct-install-beta.json", "934b45a74bf71088a1567c7c99f5d1c8d93cd44645250d7c0ddeb5389e02d3da"],
  ["1.1.9/evidence-manifest.json", "70bb0dd8c48228889c5b9ecd8d54c19c15c6b2b0a193bb265985f52949a82dfb"],
  ["1.1.9/lifecycle.json", "3703768851df8d46d9916184839525ac1ff412f14d504003f0a937d6c93cf9ba"],
  ["1.1.9/marketplace-publication.json", "20f0c7505145cdd21d076386a3ab79e53e7f741f9bbfe62f9a496c228ea687d9"],
  ["1.1.9/release-gates.json", "6fafb2e8d7882bf92fef27c65ecb5383b4fcb1d91ec409c7c4885ad201e07409"],
  ["1.1.9/support-readiness-drill.template.md", "781b9269e02dcbc794b5d0672600db6827b56b8c2f1b528f6f92329fd825ab8b"],
  ["1.1.8/contract-baseline.json", "80d9d8c207b2c39867b1fffe08d6a5beee0f34f1602270108f205c3ea3b668c0"],
  ["1.1.8/direct-install-beta.json", "af9a4b163c7ba412522179cdd9847cf00eb151c3a21fbef28cbf9f4c8f98bb7b"],
  ["1.1.8/evidence-manifest.json", "9515868d410c6530d34309db51be1e78faadb381d3fa2463e9217d529a53e6a3"],
  ["1.1.8/lifecycle.json", "9456f858b7c0c4250c2f413eaccb362205b1d8940bd98b2678a922a3bcf7c7bc"],
  ["1.1.8/marketplace-publication.json", "801fb86fc10c96bc1a0f12e602e7f62817642f864ae19eb9e0e207cb5996ec77"],
  ["1.1.8/release-gates.json", "55cc246b9261094285cfd3063f93ba41c908b958f608cb5317c35bbf2017a0b6"],
  ["1.1.8/support-readiness-drill.template.md", "1e2bf17a8ecc2b6396d64778d316f5e18e884f90690b9ea79f1110423598b8fa"],
  ["1.1.7/contract-baseline.json", "362aebe81f112968a630406cc9acdc99b80fe36f6a601ef045232649f12ea41e"],
  ["1.1.7/direct-install-beta.json", "704941bf0dd608b79bad5103de3cde3ca65f0d91edf734f4496b5973ac6073da"],
  ["1.1.7/evidence-manifest.json", "125cd5a472818a2fa99ac881bedac4994e47ea91094ea70d4e87479efbc308f6"],
  ["1.1.7/lifecycle.json", "fe170a117016e5c8d571c4c4e4d0a8c701526f6741d5313abc996afbbaaf0b23"],
  ["1.1.7/marketplace-publication.json", "5fe933514916decca386566c14120b5d9415aeb668750b30e97ca1a96bd3481a"],
  ["1.1.7/release-gates.json", "752762fc6301274fd58dd897b4294c2fde9f99ac5146b53dabb8c8c19f5338c5"],
  ["1.1.7/support-readiness-drill.template.md", "0eebdb31d797ca66bb81b298e14188effa6560228fed9452b1da1737d4d54114"],
  ["1.1.6/contract-baseline.json", "c517cef8995558a642128093178d9b73c7f52e48818df963589065d7289c77d3"],
  ["1.1.6/direct-install-beta.json", "81cf51c8c8fd081fa4cf150bc30786654155145f2d87cb1e707673ac66fef793"],
  ["1.1.6/evidence-manifest.json", "49ed0733531216d19c13afce4d3c6a2ee6d4a3babf0e204271920f50b539ae09"],
  ["1.1.6/lifecycle.json", "b8b3eb0d67f6ade2b9bae7c938817c44135ac75f5915418ff7723c816bcda4f9"],
  ["1.1.6/marketplace-publication.json", "a9b767b6de35a583be2ddb493943db193cda3f2a14a2f95a1dd1682306487449"],
  ["1.1.6/release-gates.json", "93210e3df99ea70646fcd0a384bebbfec6b919bed4ef25f1d23b57566ceef14f"],
  ["1.1.6/support-readiness-drill.template.md", "95aede1286c6ffd3e29dff285cef1e8a69c171d1ae21040714823e635d9d8857"],
  ["1.1.5/contract-baseline.json", "78a62ec38ee108727637a9e2efadf76ac7b1815a740470618db27565689d0b65"],
  ["1.1.5/direct-install-beta.json", "3d795d089068d47eef40c39ee73c1aa071f3f2c51677335d65db5eed76782148"],
  ["1.1.5/evidence-manifest.json", "8e270e7060b4b5f8085566f39cebab24daa3e8e7a3c3fa9979f5f5162c3848d2"],
  ["1.1.5/lifecycle.json", "7c7b1c1219f3a7a6d04e0fa91ff885a76e5f315a9e46d3295cb5cf3451d86294"],
  ["1.1.5/marketplace-publication.json", "6d756beb6b525f6b9466f4828eba506a153ac46db887d00dd947e00f2953948a"],
  ["1.1.5/release-gates.json", "c979edd4b1219d6bdf4acde500bfd561cfcd21a033048aa6fd85a6837e911871"],
  ["1.1.5/support-readiness-drill.template.md", "4ebc69c118b96dbf24a3e9689f4b31a15af4de7fa03107302ca127a120948d07"],
  ["1.1.4/contract-baseline.json", "265f832350b7681deba4322caf77a711d0dd174365323997c6ade53de0490585"],
  ["1.1.4/direct-install-beta.json", "f6046440071fd5a1827d6a121fa9b3564cb7a0165252d9f660294e61bc7fd7d0"],
  ["1.1.4/evidence-manifest.json", "47d2f064caab55699a2034dc1ba3448a38ea29d10050604bc948016926a98236"],
  ["1.1.4/lifecycle.json", "e9cfac3ecae4ad98fd618203216a6999445f761f12c4c782ae167b91230b57bc"],
  ["1.1.4/marketplace-publication.json", "679f4ede199130ad8ca3090e39068eae0e1992f4ef5acca8a9707e0dd1047001"],
  ["1.1.4/release-gates.json", "7f336b68922fab1e57670cf9b91fb695ae7dde80d703f82249bdf640498a70e0"],
  ["1.1.4/support-readiness-drill.template.md", "2cdf3451b15973647b7ab108fe29397d8abfa226661a5d22eb1e572490feb82c"],
  ["1.1.3/contract-baseline.json", "0a80a39031d8429505ab87962e54e6be97d1d10e78d852a898d308c39f674a87"],
  ["1.1.3/direct-install-beta.json", "1f91beba794515a4d92f52f0f48e299483a09e9f807c22b7b11087c5c047b54a"],
  ["1.1.3/evidence-manifest.json", "c351e2dcca44472b20e116a6411fdf4e6b75a23e53068261de1f1b4d41f31b22"],
  ["1.1.3/lifecycle.json", "4664886e4085ecd68e734a506171615562d3b1a6f6b00cd2bae6d5e901dbf338"],
  ["1.1.3/marketplace-publication.json", "44b90efeba490c1db320ce6c938047fa0829dae8d8d94605916eb340d0c0fa7d"],
  ["1.1.3/release-gates.json", "17cb9ceb2f133cc91226c4db73c82fa4385ad829543bd34cf2500fbc777fb26e"],
  ["1.1.3/support-readiness-drill.template.md", "2072b603a53f8790a24265d370f5dc4764dca78b09896bcb2d3f9782c7b665e5"],
  ["1.1.2/contract-baseline.json", "952d17014c939a9db6d97012f608f6a502de1d6fb339b66be55d29db27bbb0e0"],
  ["1.1.2/direct-install-beta.json", "5fcb02a45ce7e730d039463687ad3a51df383d483397ab7b0c94191bc8f91509"],
  ["1.1.2/evidence-manifest.json", "879401980f0e62adfd9f7785dc522e05661a018c01aeb6f2689640aa60cfbb74"],
  ["1.1.2/lifecycle.json", "d29b12c405739c4902681c7a79c2bc11b5467ec4e495cad5220df1bdf1325bcf"],
  ["1.1.2/marketplace-publication.json", "12edd0793564d56606e353fa4e1c3bd05799083169727d1b49011a5cd1a9fc96"],
  ["1.1.2/release-gates.json", "b6f2ac97d1319186978967f02a1dd1b7594ad368c40a7859fa4a54efbd1fdc69"],
  ["1.1.2/support-readiness-drill.template.md", "c1c35c757ef8475171e2de2f482a202bb58df6b54720a6189e75d79d5f2896fd"],
  [
    "1.0.0/contract-baseline.json",
    "2b3f1bc1fdc60c72c5168590b1899fb0360500da5be208a578eaa3d82ca65058",
  ],
  [
    "1.0.0/evidence-manifest.json",
    "e50c542b86765dc60107930a6fcf267db820aa4096c9c33fe467792f79aa9557",
  ],
  [
    "1.0.0/lifecycle.json",
    "400e350edc1192b54cadc57daeb832b61dfe760ed5b0329b8d7e1f581720d311",
  ],
  [
    "1.0.0/release-gates.json",
    "6fa535653113636334bb1ea5d76d003c36afc572d1cb68db961d5cbbb6c1237e",
  ],
  [
    "1.0.4/direct-install-beta.json",
    "992857d4fd32aab856d61a584ff96d5276c47df8bf446587fbab6ad757c26c03",
  ],
  [
    "1.0.4/marketplace-publication.json",
    "6db56658c333bcf5fc688bcdb274dd74a7d3df957f97e28793672a091da7e965",
  ],
  [
    "1.0.4/support-readiness-drill.template.md",
    "bd95af3fca52496d32c98183b2454b874645ac1f4ccf68da806f67c626764cb8",
  ],
  ["1.1.0/contract-baseline.json", "049afdb7a3919e0d59f57976ff70613363e6053a9a901d32d1a39dad5639c4f3"],
  ["1.1.0/direct-install-beta.json", "f69455a5fca2a545c416f7121697d881f764ff3a8a155ae06bf97bd2873e4fc5"],
  ["1.1.0/evidence-manifest.json", "3069acb409fa968d02c88ebcbc58900ae8c5a8276baea56368a848b18be192eb"],
  ["1.1.0/lifecycle.json", "6deb28d6c4a29862ce00acc14c675f852a0088f167be43ae1cfd8f3cd52328ca"],
  ["1.1.0/marketplace-publication.json", "eceae94c85c47a575310d1a9b6a08be9163e19e67486dcda8bcb30d1ecdba363"],
  ["1.1.0/release-gates.json", "de71f6fdf93515cbdb4982ecd1affefe925ea9c1d75414c8347d7b69065016e8"],
  ["1.1.0/support-readiness-drill.template.md", "77146c1b97cb995a65226105ab69812248a68828ba072e1c75afe8805ffd92ba"],
  ["1.1.1/contract-baseline.json", "223d81c06a912d245f1398a49480f6dc3c98f2c00749854fa39113dfd79de4d6"],
  ["1.1.1/direct-install-beta.json", "adbf4f050116d855e87897a7e532771cf2d6944e6396d0c652acf724781bb86f"],
  ["1.1.1/evidence-manifest.json", "4511ac93c6121dd1b4f93773ac630e866b43ea14c44938962056a858dc4ef1a3"],
  ["1.1.1/lifecycle.json", "39dc2a5fddba686f910dfdd55b19de0116f309259650b3fa273f11a756b74c4a"],
  ["1.1.1/marketplace-publication.json", "b91fad118dd87d119eb71a5092bdb080113b24c5bf58c3022381f5fd4cb27a56"],
  ["1.1.1/release-gates.json", "1f681bafad9422f6a6fe7622e821dcbbb93b2db88973ef5f6fb110c09eff18d5"],
  ["1.1.1/support-readiness-drill.template.md", "161fc615a5a2aa947c8ec2c056e8caf0efea9946573254816be975a9db7be787"],
]);
const expectedEndpoint = "https://mcp-claude.skillpilot.com/mcp";
const expectedTools = [
  "get_skillpilot_coach_context",
  "resume_skillpilot_learning_plan",
  "switch_skillpilot_learning_plan_subject",
  "render_skillpilot_goal_visualization",
  "start_skillpilot_memory_practice",
  "review_skillpilot_memory_practice_card",
  "get_skillpilot_navigation_options",
  "set_skillpilot_focus",
  "set_skillpilot_active_goal",
  "set_skillpilot_mastery",
  "start_skillpilot_verified_recall",
  "get_skillpilot_verified_recall_answers",
  "record_skillpilot_verified_recall_results",
  "get_skillpilot_exam_evaluation",
];
const expectedMcpApps = [
  "render_skillpilot_goal_visualization",
  "start_skillpilot_memory_practice",
];
const expectedRequiredGates = [
  "plugin-package-structural-check",
  "anthropic-plugin-cli-validation",
  "reproducible-plugin-archive",
  "remote-mcp-contract-fourteen-tools-two-apps",
  "automated-coach-web-ui-e2e",
  "paid-web-chat-real-client",
  "first-party-24h-learning-session",
  "oauth-learner-session-separation",
  "permanent-id-nondisclosure",
  "negative-replay-origin-redaction",
  "privacy-legal-support-approval",
  "anthropic-plugin-submission-metadata",
  "public-github-source-sanitization",
  "anthropic-developer-portal-submitter-access",
];
// The records of these gates check the package bytes themselves, so they bind to
// the exact candidate digest and revision. Every other gate checks the running
// service or records an approval: its record names the candidate it was made
// with and stays valid for later candidates until a change touches what it
// proves (Product Owner, 28 November 2026).
const candidateBoundGates = new Set([
  "plugin-package-structural-check",
  "anthropic-plugin-cli-validation",
  "reproducible-plugin-archive",
  "public-github-source-sanitization",
]);
// The cutover of 3 and 4 December 2026 gave the plugin its one endpoint and its name. A record
// of these gates that was made with a plugin of another name proves neither and does not carry
// over: the automated coach test through Claude's web interface has to run with this plugin.
const identityBoundGates = new Set([
  "automated-coach-web-ui-e2e",
]);
const expectedSubmissionPrerequisiteEvidence = [
  {
    gateId: "public-github-source-sanitization",
    evidenceId: "public-github-source-final-plugin-candidate",
    kind: "public-source-security-review",
  },
  {
    gateId: "anthropic-developer-portal-submitter-access",
    evidenceId: "anthropic-developer-portal-submitter-access-final-candidate",
    kind: "submitter-authorization-record",
  },
  {
    gateId: "automated-coach-web-ui-e2e",
    evidenceId: "automated-coach-web-ui-e2e-final-candidate",
    kind: "automated-web-ui-acceptance-record",
  },
];
const lifecycleStates = [
  "PRE_SUBMISSION",
  "READY_FOR_SUBMISSION",
  "SUBMITTED",
  "PUBLISHED",
];

export function verifyClaudePluginV1Release({
  repositoryRoot = defaultRepositoryRoot,
  expectedState = null,
} = {}) {
  const errors = [];
  const blockers = [];
  const check = (condition, message) => {
    if (!condition) errors.push(message);
  };

  let gates;
  let lifecycle;
  let evidence;
  let baseline;
  try {
    gates = readJson(repositoryRoot, `${releaseRoot}/release-gates.json`);
    lifecycle = readJson(repositoryRoot, `${releaseRoot}/lifecycle.json`);
    evidence = readJson(repositoryRoot, `${releaseRoot}/evidence-manifest.json`);
    baseline = readJson(repositoryRoot, `${releaseRoot}/contract-baseline.json`);
  } catch (error) {
    return unknownResult(error, blockers);
  }

  const packageValidation = validateClaudePluginPackage(
    safeRepositoryPath(repositoryRoot, pluginRoot),
  );
  errors.push(...packageValidation.errors.map((error) => `Plugin package: ${error}`));
  verifyHistoricalReleaseHistory(repositoryRoot, check);

  check(gates.schemaVersion === 1, "Unsupported plugin release-gates schemaVersion.");
  check(lifecycle.schemaVersion === 1, "Unsupported plugin lifecycle schemaVersion.");
  check(evidence.schemaVersion === 1, "Unsupported plugin evidence schemaVersion.");
  check(baseline.schemaVersion === 1, "Unsupported plugin contract-baseline schemaVersion.");

  for (const document of [gates, lifecycle, evidence, baseline]) {
    check(
      document?.lane === "CLAUDE_PUBLIC_PLUGIN_V1",
      "Every plugin release document must use lane CLAUDE_PUBLIC_PLUGIN_V1.",
    );
    check(
      document?.pluginIdentity === expectedPluginIdentity,
      "Every plugin release document must use the SkillPilot Claude plugin identity.",
    );
    check(
      document?.pluginVersion === expectedPluginVersion,
      `Every plugin release document must use Claude plugin version ${expectedPluginVersion}.`,
    );
  }

  check(
    lifecycleStates.includes(lifecycle?.state),
    `Plugin lifecycle state must be one of ${lifecycleStates.join(", ")}.`,
  );
  if (expectedState !== null) {
    check(
      lifecycle?.state === expectedState,
      `Expected plugin lifecycle ${expectedState}, found ${String(lifecycle?.state)}.`,
    );
  }
  check(
    lifecycle?.submissionTarget === "ANTHROPIC_DIRECTORY_DEVELOPER_PORTAL",
    "Plugin lifecycle must target Anthropic's directory developer portal; the Console plugin form is no longer supported.",
  );
  check(
    lifecycle?.connectorDirectoryDependency === "none",
    "Plugin lifecycle must not depend on Connector Directory publication.",
  );
  check(
    sameSet(lifecycle?.supportedSurfaces, ["paid_claude_web_chat"]),
    "Plugin lifecycle must scope the candidate to eligible paid Claude Web chat.",
  );
  const deferredSurfaces = Array.isArray(lifecycle?.deferredSurfaces)
    ? lifecycle.deferredSurfaces
    : [];
  check(
    deferredSurfaces.length === 1
      && deferredSurfaces[0]?.surface === "claude_pro_android_chat"
      && deferredSurfaces[0]?.decidedAt === "2026-11-28"
      && deferredSurfaces[0]?.decidedBy === "product-owner"
      && nonBlankWithin(deferredSurfaces[0]?.reason, 1_000),
    "Plugin lifecycle must record Claude Pro Android chat as deferred by the Product Owner on 2026-11-28.",
  );
  check(
    lifecycle?.distributionQualification?.directInstallPilot
        === "historical_pre_1_1_paid_web_and_claude_pro_account_direct_install_then_native_android_chat"
      && Object.keys(lifecycle?.distributionQualification ?? {}).length === 1,
    "Plugin lifecycle must keep the historical pre-1.1 direct-install observation and claim no Android acceptance.",
  );
  const releaseDecisions = Array.isArray(lifecycle?.productOwnerReleaseDecisions)
    ? lifecycle.productOwnerReleaseDecisions
    : [];
  check(
    releaseDecisions.some((decision) => decision?.approvedAt === "2026-11-28"
      && decision?.approvedBy === "product-owner"
      && /service\s+tests and approvals carry over/u.test(decision?.scope ?? "")
      && /inherited candidate acceptance/u.test(decision?.supersedes ?? "")),
    "Plugin lifecycle must record the 2026-11-28 Product Owner decision that service tests and approvals carry over.",
  );
  check(
    sameSet(lifecycle?.excludedClaims, [
      "claude_free",
      "claude_ios_chat",
      "android_in_app_plugin_installation",
      "claude_desktop_chat",
      "claude_cowork",
      "public_claude_code",
      "hooks",
      "subagents",
    ]),
    "Plugin lifecycle must exclude Claude Free, iOS, Android in-app installation, Desktop Chat, Cowork, public Claude Code, hooks and subagent claims.",
  );
  check(
    lifecycle?.productOwnerAuthorization?.approvedAt === "2026-12-05"
      && lifecycle?.productOwnerAuthorization?.approvedBy === "product-owner"
      && /local preparation of the exact SkillPilot Coach 1\.2\.2 candidate/u.test(lifecycle?.productOwnerAuthorization?.scope ?? "")
      && /Preserve all published 1\.2\.1 files and evidence/u.test(lifecycle?.productOwnerAuthorization?.scope ?? "")
      && /all external publication and exact-candidate host acceptance remain pending/u.test(lifecycle?.productOwnerAuthorization?.scope ?? "")
      && Array.isArray(lifecycle?.productOwnerAuthorization?.excludes)
      && lifecycle.productOwnerAuthorization.excludes.some((entry) => /Developer-portal submission, Marketplace publication, guide activation and credential changes/u.test(entry))
      && lifecycle.productOwnerAuthorization.excludes.some((entry) => /Connector Directory/u.test(entry)),
    "Plugin lifecycle must record local 1.2.2 preparation authority without submission or publication.",
  );
  check(
    lifecycle?.releaseLine?.major === 1
      && lifecycle?.releaseLine?.version === expectedPluginVersion,
    "Plugin lifecycle must identify the Claude plugin v1 release line.",
  );
  check(
    ["pre_submission_candidate", "frozen_for_submission", "published"].includes(
      lifecycle?.releaseLine?.status,
    ),
    "Plugin release-line status is invalid.",
  );
  check(
    lifecycle?.externalStateEvidence
      && ["submissionEvidenceId", "publicationEvidenceId"].every(
        (field) => lifecycle.externalStateEvidence[field] === null
          || nonBlankWithin(lifecycle.externalStateEvidence[field], 200),
      ),
    "Plugin external-state evidence fields must be null or evidence IDs.",
  );

  check(
    gates?.submissionChannel === "ANTHROPIC_DIRECTORY_DEVELOPER_PORTAL",
    "Plugin gates must target Anthropic's directory developer portal.",
  );
  check(
    gates?.connectorDirectoryDependency === "none",
    "Plugin gates must be independent of the Connector Directory lane.",
  );
  const gateList = Array.isArray(gates?.gates) ? gates.gates : [];
  const gateIds = gateList.map((gate) => gate?.id);
  check(
    sameSet(gateIds, expectedRequiredGates),
    "Plugin release gates must match the independent public-plugin gate set exactly.",
  );
  check(
    gateList.every((gate) => gate?.required === true),
    "Every declared Claude plugin v1 gate must be required.",
  );
  check(
    gateList.every((gate) => ["pass", "pending", "blocked"].includes(gate?.status)),
    "Plugin gates must use pass, pending or blocked status.",
  );
  check(
    new Set(gateIds).size === gateIds.length,
    "Plugin gate IDs must be unique.",
  );
  check(
    gateIds.every((gateId) => !/(?:team|enterprise|directory|permanent-slug)/iu.test(gateId ?? "")),
    "Plugin readiness must not include Team, Enterprise, Directory or permanent-slug gates.",
  );

  const evidenceEntries = Array.isArray(evidence?.entries) ? evidence.entries : [];
  const evidenceById = new Map(evidenceEntries.map((entry) => [entry?.id, entry]));
  check(
    evidence?.candidateContractSha256 === baseline?.candidateContractSha256,
    "Plugin evidence manifest must bind to the checked-in plugin candidate digest.",
  );
  check(
    evidence?.candidateRevision === baseline?.baseRevision,
    "Plugin evidence manifest must bind to the checked-in plugin candidate revision.",
  );
  check(
    evidenceById.size === evidenceEntries.length,
    "Plugin evidence IDs must be unique.",
  );
  validateEvidence({
    entries: evidenceEntries,
    gateIds: new Set(gateIds),
    baseline,
    otherIdentityDigests: candidateDigestsOfOtherIdentities(repositoryRoot, baseline?.pluginIdentity),
    check,
  });

  for (const prerequisite of expectedSubmissionPrerequisiteEvidence) {
    const gate = gateList.find(({ id }) => id === prerequisite.gateId);
    const entry = evidenceById.get(prerequisite.evidenceId);
    check(
      sameSet(gate?.evidence, [prerequisite.evidenceId]),
      `Gate ${prerequisite.gateId} must use its dedicated evidence record.`,
    );
    check(
      entry?.kind === prerequisite.kind
        && sameSet(entry?.gateIds, [prerequisite.gateId]),
      `Evidence ${prerequisite.evidenceId} must have kind ${prerequisite.kind} and bind only to gate ${prerequisite.gateId}.`,
    );
  }

  for (const gate of gateList) {
    const gateEvidenceIds = Array.isArray(gate?.evidence) ? gate.evidence : [];
    check(
      new Set(gateEvidenceIds).size === gateEvidenceIds.length,
      `Gate ${String(gate?.id)} has duplicate evidence IDs.`,
    );
    check(
      gateEvidenceIds.every((evidenceId) => evidenceById.has(evidenceId)),
      `Gate ${String(gate?.id)} references unknown evidence.`,
    );
    if (gate?.status === "pass") {
      check(
        gateEvidenceIds.length > 0,
        `Passed gate ${String(gate?.id)} needs approved evidence.`,
      );
      for (const evidenceId of gateEvidenceIds) {
        const entry = evidenceById.get(evidenceId);
        const approvedForGate = entry?.status === "approved"
          && Array.isArray(entry?.gateIds)
          && entry.gateIds.includes(gate.id);
        if (candidateBoundGates.has(gate.id)) {
          check(
            approvedForGate
              && entry?.candidateContractSha256 === baseline?.candidateContractSha256
              && entry?.candidateRevision === baseline?.baseRevision,
            `Passed gate ${String(gate?.id)} is not backed by approved current-candidate evidence.`,
          );
        } else {
          check(
            approvedForGate
              && /^[0-9a-f]{64}$/u.test(entry?.candidateContractSha256 ?? "")
              && /^[0-9a-f]{40}$/u.test(entry?.candidateRevision ?? ""),
            `Passed gate ${String(gate?.id)} is not backed by approved evidence that names its candidate.`,
          );
        }
      }
    }
  }

  let currentBaseline;
  try {
    currentBaseline = buildCurrentPluginBaseline({
      repositoryRoot,
      baseRevision: baseline?.baseRevision,
      capturedAt: baseline?.capturedAt,
      state: baseline?.state,
    });
  } catch (error) {
    errors.push(error instanceof Error ? error.message : String(error));
  }
  if (currentBaseline) {
    check(
      stableStringify(baseline) === stableStringify(currentBaseline),
      "Checked-in Claude plugin baseline does not match the current publication package.",
    );
  }

  const requiredPending = gateList.filter((gate) => gate?.status !== "pass");
  blockers.push(...requiredPending.map((gate) => `${gate.id}: ${gate.status}`));

  const state = lifecycle?.state;
  const submissionEvidenceId = lifecycle?.externalStateEvidence?.submissionEvidenceId;
  const publicationEvidenceId = lifecycle?.externalStateEvidence?.publicationEvidenceId;
  if (["PRE_SUBMISSION", "READY_FOR_SUBMISSION"].includes(state)) {
    check(
      submissionEvidenceId === null && publicationEvidenceId === null,
      `${state} must not record submission or publication evidence before those external states occur.`,
    );
  } else if (state === "SUBMITTED") {
    check(
      publicationEvidenceId === null,
      "SUBMITTED must not record publication evidence before publication occurs.",
    );
  }

  if (state === "PRE_SUBMISSION") {
    check(gates?.submissionReady === false, "PRE_SUBMISSION must keep submissionReady=false.");
    check(
      baseline?.state === "PRE_SUBMISSION_CANDIDATE",
      "PRE_SUBMISSION must use a PRE_SUBMISSION_CANDIDATE plugin baseline.",
    );
    check(
      lifecycle?.releaseLine?.status === "pre_submission_candidate",
      "PRE_SUBMISSION must keep the plugin release line pre_submission_candidate.",
    );
  } else if (["READY_FOR_SUBMISSION", "SUBMITTED", "PUBLISHED"].includes(state)) {
    check(gates?.submissionReady === true, `${state} requires submissionReady=true.`);
    check(requiredPending.length === 0, `${state} requires every plugin gate to pass.`);
    check(
      baseline?.state === "FROZEN_FOR_SUBMISSION",
      `${state} requires a FROZEN_FOR_SUBMISSION plugin baseline.`,
    );
    check(
      lifecycle?.releaseLine?.status
        === (state === "PUBLISHED" ? "published" : "frozen_for_submission"),
      `${state} requires the matching immutable plugin release-line status.`,
    );
  }

  if (["SUBMITTED", "PUBLISHED"].includes(state)) {
    verifyLifecycleEvidence({
      field: "submissionEvidenceId",
      state: "SUBMITTED",
      expectedEvidenceId: "anthropic-plugin-submission-receipt",
      expectedKind: "external-lifecycle-record",
      lifecycle,
      evidenceById,
      baseline,
      check,
    });
  }
  if (state === "PUBLISHED") {
    verifyLifecycleEvidence({
      field: "publicationEvidenceId",
      state: "PUBLISHED",
      expectedEvidenceId: "anthropic-plugin-publication-record",
      expectedKind: "external-lifecycle-record",
      lifecycle,
      evidenceById,
      baseline,
      check,
    });
  }

  return {
    errors,
    blockers,
    lifecycleState: lifecycle?.state ?? "UNKNOWN",
    publicationStatus: lifecycle?.state ?? "UNKNOWN",
    pluginVersion: lifecycle?.pluginVersion ?? "UNKNOWN",
    requiredGateCount: gateList.length,
    requiredPendingCount: requiredPending.length,
    candidateContractSha256: baseline?.candidateContractSha256 ?? null,
  };
}

export function buildCurrentPluginBaseline({
  repositoryRoot = defaultRepositoryRoot,
  baseRevision = currentRevision(repositoryRoot),
  capturedAt = new Date().toISOString().slice(0, 10),
  state = "PRE_SUBMISSION_CANDIDATE",
} = {}) {
  if (!/^[0-9a-f]{40}$/u.test(baseRevision ?? "")) {
    throw new Error("Claude plugin baseline baseRevision must be a full Git SHA.");
  }
  const root = safeRepositoryPath(repositoryRoot, pluginRoot);
  const validation = validateClaudePluginPackage(root);
  if (validation.errors.length > 0) {
    throw new Error(`Cannot baseline invalid Claude plugin:\n- ${validation.errors.join("\n- ")}`);
  }

  const files = publicationFiles.map((relativePath) => {
    const repositoryPath = `${pluginRoot}/${relativePath}`;
    const absolute = safeRepositoryPath(repositoryRoot, repositoryPath);
    return {
      path: repositoryPath,
      sha256: sha256(readFileSync(absolute)),
    };
  });

  const temporaryRoot = mkdtempSync(resolve(tmpdir(), "skillpilot-claude-plugin-baseline-"));
  let archive;
  try {
    archive = buildClaudePluginPackage({
      root,
      outputPath: resolve(temporaryRoot, archiveLabel),
    });
  } finally {
    rmSync(temporaryRoot, { recursive: true, force: true });
  }

  const connectorContractBaseline = loadConnectorContractBaselineBinding(repositoryRoot);
  const remoteContract = {
    endpoint: expectedEndpoint,
    ownership: "remote_connector",
    directoryPublicationRequired: false,
    connectorContractBaseline,
    tools: expectedTools,
    optionalCompletionTools: ["confirm_skillpilot_completion_contract", "choose_skillpilot_completion_route"],
    mcpApps: expectedMcpApps,
  };
  const candidateContractSha256 = calculatePluginCandidateContractSha256({
    baseRevision,
    files,
    archiveSha256: archive.sha256,
    remoteContract,
  });

  return {
    schemaVersion: 1,
    lane: "CLAUDE_PUBLIC_PLUGIN_V1",
    pluginIdentity: expectedPluginIdentity,
    pluginVersion: expectedPluginVersion,
    state,
    capturedAt,
    baseRevision,
    candidateContractSha256,
    digestAlgorithm: "SHA-256 over sorted UTF-8 records for base revision, publication-file digests, deterministic .plugin archive digest and canonical remote-contract JSON including the exact Claude connector-v1 contract-baseline digest",
    purpose: "Pins the local Claude plugin v1 candidate package and retains the unchanged historical Claude connector-v1 contract baseline as a reference. That reference does not certify the updated local backend, which requires separate focused contract tests; Connector Directory and exact-candidate host acceptance remain independent.",
    archive: {
      name: archiveLabel,
      format: "deterministic-stored-zip",
      bytes: archive.bytes,
      sha256: archive.sha256,
      entries: archive.entries,
    },
    remoteContract,
    files,
  };
}

// archiveName is the name the archive carries in its baseline (archive.name): a dossier made
// under the plugin's earlier name is reproduced with that name, the current one by default.
export function calculatePluginCandidateContractSha256({
  baseRevision,
  files,
  archiveSha256,
  remoteContract,
  archiveName = archiveLabel,
}) {
  const records = [
    `base:${baseRevision}\n`,
    ...files.map((entry) => `file:${entry.path}\0${entry.sha256}\n`),
    `package:${archiveName}\0${archiveSha256}\n`,
    `remote:${stableStringify(remoteContract)}\n`,
  ].sort((left, right) => compareCodeUnits(left, right));
  return sha256(Buffer.from(records.join(""), "utf8"));
}

// The candidate digests of every archived dossier whose plugin carries another name.
function candidateDigestsOfOtherIdentities(repositoryRoot, pluginIdentity) {
  const digests = new Set();
  const historyRoot = safeRepositoryPath(repositoryRoot, historicalReleaseRoot);
  if (!existsSync(historyRoot)) return digests;
  for (const versionEntry of readdirSync(historyRoot, { withFileTypes: true })) {
    if (!versionEntry.isDirectory()) continue;
    const baselinePath = resolve(historyRoot, versionEntry.name, "contract-baseline.json");
    if (!existsSync(baselinePath)) continue;
    let historical;
    try {
      historical = JSON.parse(readFileSync(baselinePath, "utf8"));
    } catch {
      continue;
    }
    if (historical?.pluginIdentity !== pluginIdentity
        && /^[0-9a-f]{64}$/u.test(historical?.candidateContractSha256 ?? "")) {
      digests.add(historical.candidateContractSha256);
    }
  }
  return digests;
}

function validateEvidence({ entries, gateIds, baseline, otherIdentityDigests = new Set(), check }) {
  for (const entry of entries) {
    const entryGateIds = Array.isArray(entry?.gateIds) ? entry.gateIds : [];
    check(
      !entryGateIds.some((gateId) => identityBoundGates.has(gateId))
        || !otherIdentityDigests.has(entry?.candidateContractSha256),
      `Plugin evidence ${entry?.id ?? "UNKNOWN"} was made with a plugin of another name and does not carry over across the cutover.`,
    );
    const entryLifecycleStates = Array.isArray(entry?.lifecycleStates)
      ? entry.lifecycleStates
      : [];
    // A record that carries over names the candidate it was made with; a record
    // of a package check or of the submission binds to the current candidate.
    const carriesOver = entryLifecycleStates.length === 0
      && entryGateIds.length > 0
      && entryGateIds.every((gateId) => !candidateBoundGates.has(gateId));
    check(nonBlankWithin(entry?.id, 200), "Every plugin evidence entry needs an ID.");
    check(
      ["reference_required", "recorded", "approved"].includes(entry?.status),
      `Plugin evidence ${entry?.id ?? "UNKNOWN"} has an invalid status.`,
    );
    check(
      new Set(entryGateIds).size === entryGateIds.length
        && entryGateIds.every((gateId) => gateIds.has(gateId)),
      `Plugin evidence ${entry?.id ?? "UNKNOWN"} must name valid unique gate IDs.`,
    );
    check(
      new Set(entryLifecycleStates).size === entryLifecycleStates.length
        && entryLifecycleStates.every((state) => ["SUBMITTED", "PUBLISHED"].includes(state)),
      `Plugin evidence ${entry?.id ?? "UNKNOWN"} has invalid lifecycle-state bindings.`,
    );
    check(
      entryGateIds.length > 0 || entryLifecycleStates.length > 0,
      `Plugin evidence ${entry?.id ?? "UNKNOWN"} needs a gate or lifecycle-state binding.`,
    );
    check(
      carriesOver
        ? /^[0-9a-f]{64}$/u.test(entry?.candidateContractSha256 ?? "")
        : entry?.candidateContractSha256 === baseline?.candidateContractSha256,
      carriesOver
        ? `Plugin evidence ${entry?.id ?? "UNKNOWN"} must name the plugin candidate digest it was made with.`
        : `Plugin evidence ${entry?.id ?? "UNKNOWN"} must bind to the current plugin candidate digest.`,
    );
    if (["recorded", "approved"].includes(entry?.status)) {
      check(
        nonBlankWithin(entry?.externalEvidenceId, 500),
        `Plugin evidence ${entry?.id ?? "UNKNOWN"} needs an external ID.`,
      );
      check(
        /^[0-9a-f]{64}$/u.test(entry?.sha256 ?? ""),
        `Plugin evidence ${entry?.id ?? "UNKNOWN"} needs a SHA-256 digest.`,
      );
      check(
        carriesOver
          ? /^[0-9a-f]{40}$/u.test(entry?.candidateRevision ?? "")
          : entry?.candidateRevision === baseline?.baseRevision,
        carriesOver
          ? `Plugin evidence ${entry?.id ?? "UNKNOWN"} must name the plugin candidate revision it was made with.`
          : `Plugin evidence ${entry?.id ?? "UNKNOWN"} must bind to the current plugin candidate revision.`,
      );
    }
    if (entry?.status === "approved") {
      check(
        nonBlankWithin(entry?.approvedBy, 200),
        `Plugin evidence ${entry?.id ?? "UNKNOWN"} needs an approver.`,
      );
      check(
        /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}Z)?$/u.test(entry?.approvedAt ?? ""),
        `Plugin evidence ${entry?.id ?? "UNKNOWN"} needs approvedAt.`,
      );
    }
  }
}

function verifyLifecycleEvidence({
  field,
  state,
  expectedEvidenceId,
  expectedKind,
  lifecycle,
  evidenceById,
  baseline,
  check,
}) {
  const evidenceId = lifecycle?.externalStateEvidence?.[field];
  check(nonBlankWithin(evidenceId, 200), `${state} requires ${field}.`);
  check(
    evidenceId === expectedEvidenceId,
    `${state} requires ${field} to use ${expectedEvidenceId}.`,
  );
  const entry = evidenceById.get(evidenceId);
  check(Boolean(entry), `${field} references unknown plugin evidence ${String(evidenceId)}.`);
  if (!entry) return;
  check(entry.kind === expectedKind, `${field} plugin evidence must have kind ${expectedKind}.`);
  check(entry.status === "approved", `${field} plugin evidence must be approved.`);
  check(
    entry.candidateContractSha256 === baseline?.candidateContractSha256,
    `${field} plugin evidence targets a different candidate.`,
  );
  check(
    entry.candidateRevision === baseline?.baseRevision,
    `${field} plugin evidence targets a different candidate revision.`,
  );
  check(
    Array.isArray(entry.lifecycleStates) && entry.lifecycleStates.includes(state),
    `${field} plugin evidence is not bound to ${state}.`,
  );
}

function loadConnectorContractBaselineBinding(repositoryRoot) {
  const absolute = safeRepositoryPath(repositoryRoot, connectorContractBaselinePath);
  const bytes = readFileSync(absolute);
  let baseline;
  try {
    baseline = JSON.parse(bytes.toString("utf8"));
  } catch (error) {
    throw new Error(
      `Cannot parse Claude connector-v1 contract baseline: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }

  if (baseline?.schemaVersion !== 1) {
    throw new Error("Unsupported Claude connector-v1 contract-baseline schemaVersion.");
  }
  if (!/^[0-9a-f]{40}$/u.test(baseline?.baseRevision ?? "")) {
    throw new Error("Claude connector-v1 contract baseline needs a full baseRevision.");
  }
  if (!/^[0-9a-f]{64}$/u.test(baseline?.candidateContractSha256 ?? "")) {
    throw new Error("Claude connector-v1 contract baseline needs candidateContractSha256.");
  }
  const files = Array.isArray(baseline?.files) ? baseline.files : [];
  const trees = Array.isArray(baseline?.trees) ? baseline.trees : [];
  if (files.length === 0 || trees.length === 0) {
    throw new Error("Claude connector-v1 contract baseline needs files and trees.");
  }
  const records = [
    `base:${baseline.baseRevision}\n`,
    ...files.map((entry) => connectorContractRecord("file", entry)),
    ...trees.map((entry) => connectorContractRecord("tree", entry)),
  ].sort((left, right) => compareCodeUnits(left, right));
  const calculatedDigest = sha256(Buffer.from(records.join(""), "utf8"));
  if (calculatedDigest !== baseline.candidateContractSha256) {
    throw new Error(
      "Claude connector-v1 contract baseline candidateContractSha256 does not match its inventory.",
    );
  }

  return {
    path: connectorContractBaselinePath,
    sha256: sha256(bytes),
    baseRevision: baseline.baseRevision,
    candidateContractSha256: baseline.candidateContractSha256,
  };
}

export function verifyHistoricalReleaseHistory(repositoryRoot, check) {
  const historyRoot = safeRepositoryPath(repositoryRoot, historicalReleaseRoot);
  const actualFiles = [];
  for (const versionEntry of readdirSync(historyRoot, { withFileTypes: true })) {
    const version = versionEntry.name;
    check(
      versionEntry.isDirectory() && !versionEntry.isSymbolicLink(),
      `Historical plugin release entry must be a directory: ${version}`,
    );
    if (!versionEntry.isDirectory() || versionEntry.isSymbolicLink()) continue;
    for (const fileEntry of readdirSync(resolve(historyRoot, version), {
      withFileTypes: true,
    })) {
      const relativePath = `${version}/${fileEntry.name}`;
      actualFiles.push(relativePath);
      check(
        fileEntry.isFile() && !fileEntry.isSymbolicLink(),
        `Historical plugin release entry must be a regular file: ${relativePath}`,
      );
      const expectedDigest = expectedHistoricalReleaseFiles.get(relativePath);
      check(
        expectedDigest !== undefined,
        `Unexpected historical plugin release file: ${relativePath}`,
      );
      if (expectedDigest !== undefined && fileEntry.isFile()) {
        check(
          sha256(readFileSync(resolve(historyRoot, relativePath))) === expectedDigest,
          `Historical plugin release file changed: ${relativePath}`,
        );
      }
    }
  }
  check(
    sameSet(actualFiles, [...expectedHistoricalReleaseFiles.keys()]),
    "Historical plugin release inventory must retain the complete immutable dossiers and publication metadata.",
  );
}

function connectorContractRecord(kind, entry) {
  if (!nonBlankWithin(entry?.path, 500) || !/^[0-9a-f]{64}$/u.test(entry?.sha256 ?? "")) {
    throw new Error(`Invalid Claude connector-v1 ${kind} contract-baseline entry.`);
  }
  return `${kind}:${entry.path}\0${entry.sha256}\n`;
}

function unknownResult(error, blockers) {
  return {
    errors: [error instanceof Error ? error.message : String(error)],
    blockers,
    lifecycleState: "UNKNOWN",
    publicationStatus: "UNKNOWN",
    pluginVersion: "UNKNOWN",
    requiredGateCount: 0,
    requiredPendingCount: 0,
    candidateContractSha256: null,
  };
}

function currentRevision(repositoryRoot) {
  return execFileSync("git", ["-C", resolve(repositoryRoot), "rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim();
}

function readJson(repositoryRoot, repositoryPath) {
  return JSON.parse(readFileSync(safeRepositoryPath(repositoryRoot, repositoryPath), "utf8"));
}

function safeRepositoryPath(repositoryRoot, repositoryPath) {
  const root = resolve(repositoryRoot);
  const target = resolve(root, repositoryPath);
  if (target !== root && !target.startsWith(`${root}${sep}`)) {
    throw new Error(`Path escapes repository root: ${repositoryPath}`);
  }
  if (!existsSync(target)) {
    throw new Error(`Missing release file: ${repositoryPath}`);
  }
  const stat = lstatSync(target);
  if (stat.isSymbolicLink()) {
    throw new Error(`Release path must not be a symlink: ${repositoryPath}`);
  }
  return target;
}

function stableStringify(value) {
  if (Array.isArray(value)) {
    return `[${value.map((entry) => stableStringify(entry)).join(",")}]`;
  }
  if (value !== null && typeof value === "object") {
    return `{${Object.keys(value).sort(compareCodeUnits).map((key) =>
      `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

function compareCodeUnits(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

function sameSet(actual, expected) {
  return Array.isArray(actual)
    && actual.length === expected.length
    && new Set(actual).size === actual.length
    && expected.every((entry) => actual.includes(entry));
}

function nonBlankWithin(value, maximum) {
  return typeof value === "string"
    && value.trim().length > 0
    && value.length <= maximum;
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function parseArguments(arguments_) {
  const result = { expectedState: null, printCurrentBaseline: false, errors: [] };
  for (let index = 0; index < arguments_.length; index += 1) {
    const argument = arguments_[index];
    if (argument === "--print-current-baseline") {
      result.printCurrentBaseline = true;
    } else if (argument === "--expect-state") {
      result.expectedState = arguments_[index + 1] ?? null;
      index += 1;
    } else {
      result.errors.push(`Unknown argument: ${argument}`);
    }
  }
  if (result.expectedState !== null && !lifecycleStates.includes(result.expectedState)) {
    result.errors.push(`Invalid --expect-state: ${result.expectedState}`);
  }
  return result;
}

const invokedPath = process.argv[1]
  ? pathToFileURL(resolve(process.argv[1])).href
  : "";
if (invokedPath === import.meta.url) {
  const options = parseArguments(process.argv.slice(2));
  if (options.errors.length > 0) {
    for (const error of options.errors) console.error(error);
    process.exitCode = 2;
  } else if (options.printCurrentBaseline) {
    console.log(JSON.stringify(buildCurrentPluginBaseline(), null, 2));
  } else {
    const result = verifyClaudePluginV1Release({
      expectedState: options.expectedState,
    });
    if (result.errors.length > 0) {
      console.error(`CHECK claude_plugin_v1_release FAIL state=${result.lifecycleState}`);
      for (const error of result.errors) console.error(`ERROR ${error}`);
      if (result.blockers.length > 0) {
        console.error("PLUGIN_SUBMISSION_BLOCKED pending release gates:");
        for (const blocker of result.blockers) console.error(`- ${blocker}`);
      }
      process.exitCode = 1;
    } else {
      console.log(
        `CHECK claude_plugin_v1_release STRUCTURAL_PASS state=${result.lifecycleState} `
          + `version=${result.pluginVersion} required_gates=${result.requiredGateCount} `
          + `required_pending=${result.requiredPendingCount}`,
      );
      if (result.blockers.length > 0) {
        console.log("PLUGIN_SUBMISSION_BLOCKED pending release gates:");
        for (const blocker of result.blockers) console.log(`- ${blocker}`);
      }
    }
  }
}
