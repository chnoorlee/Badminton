#!/usr/bin/env node

const { commonImageWorkflow2 } = require('./config.js');
const { parseCommonArgs, printUsage } = require('./lib/commonAssetCli.js');
const { produceCommonAsset } = require('./lib/commonAssetProducer.js');

const SCOPE = 'ProduceImageToImage';
const USAGE = `
Usage:
  node produceImageToImage.js --prompt <prompt> --image-url <url> --name <name> [--cdn-dir <cdn_dir>] [options]

Options:
  --prompt <prompt>       Text prompt for image transformation.
  --prompt-file <path>    Read prompt from a UTF-8 text file instead of --prompt.
  --image-url <url>       Reference image URL accepted by Flowspace.
  --name <name>           Output base name.
  --cdn-dir <path>        CDN directory. Defaults to ai-game/asset-produce/<name>.
  --work-dir <path>       Local working directory. Defaults to a temp directory.
  --keep-workdir          Keep downloaded local assets.
  --help                  Show this help.

Output:
  Uploads <name>_normal.png and <name>_alpha.png to CDN, then prints JSON with normal_uri and alpha_uri.
`;

async function main() {
  const args = parseCommonArgs(process.argv.slice(2), {
    usage: USAGE,
    required: ['prompt', 'imageUrl', 'name'],
    valueOptions: ['image-url'],
  });

  return produceCommonAsset({
    scope: SCOPE,
    workflow: commonImageWorkflow2,
    params: {
      [commonImageWorkflow2.promptNode]: args.prompt,
      [commonImageWorkflow2.mediaInputNode]: args.imageUrl,
    },
    responseNodes: {
      normal: commonImageWorkflow2.normalImage,
      alpha: commonImageWorkflow2.alphaImage,
    },
    outputs: [
      { key: 'normal', fileName: (name) => `${name}_normal.png` },
      { key: 'alpha', fileName: (name) => `${name}_alpha.png` },
    ],
    name: args.name,
    cdnDir: args.cdnDir,
    workDir: args.workDir,
    keepWorkdir: args.keepWorkdir,
  });
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`[${SCOPE}] Error:`, error instanceof Error ? error.message : error);
    printUsage(USAGE);
    process.exit(1);
  });
}
