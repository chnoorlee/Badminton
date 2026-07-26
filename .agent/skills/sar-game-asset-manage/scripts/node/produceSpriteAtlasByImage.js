#!/usr/bin/env node

const path = require('path');
const { commonSpriteWorkflow } = require('./config.js');
const { parseCommonArgs, printUsage } = require('./lib/commonAssetCli.js');
const { produceCommonAsset, sanitizeName } = require('./lib/commonAssetProducer.js');

const SCOPE = 'ProduceSpriteAtlasByImage';
const USAGE = `
Usage:
  node produceSpriteAtlasByImage.js --prompt <prompt> --image-url <url> --name <name> [--cdn-dir <cdn_dir>] [options]

Options:
  --prompt <prompt>       Text prompt for sprite atlas generation.
  --prompt-file <path>    Read prompt from a UTF-8 text file instead of --prompt.
  --image-url <url>       Reference base image URL accepted by Flowspace.
  --name <name>           Output base name.
  --cdn-dir <path>        CDN directory. Defaults to ai-game/sprite-animation/<name>.
  --work-dir <path>       Local working directory. Defaults to a temp directory.
  --keep-workdir          Keep downloaded local assets.
  --help                  Show this help.

Output:
  Uploads <name>_normal_atlas.png and <name>_alpha_atlas.png to CDN, then prints JSON with normal_atlas_uri and alpha_atlas_uri.
`;

async function main() {
  const args = parseCommonArgs(process.argv.slice(2), {
    usage: USAGE,
    required: ['prompt', 'imageUrl', 'name'],
    valueOptions: ['image-url'],
  });
  const name = sanitizeName(args.name);

  return produceCommonAsset({
    scope: SCOPE,
    workflow: commonSpriteWorkflow,
    params: {
      [commonSpriteWorkflow.promptNode]: args.prompt,
      [commonSpriteWorkflow.mediaInputNode]: args.imageUrl,
    },
    responseNodes: {
      normal_atlas: commonSpriteWorkflow.normalAtlas,
      alpha_atlas: commonSpriteWorkflow.alphaAtlasImage,
    },
    outputs: [
      { key: 'normal_atlas', fileName: (outputName) => `${outputName}_normal_atlas.png` },
      { key: 'alpha_atlas', fileName: (outputName) => `${outputName}_alpha_atlas.png` },
    ],
    name,
    cdnDir: args.cdnDir || path.posix.join('ai-game', 'sprite-animation', name),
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
