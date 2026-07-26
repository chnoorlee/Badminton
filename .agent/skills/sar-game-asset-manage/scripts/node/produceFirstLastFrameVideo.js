#!/usr/bin/env node

const { commonVideoWorkflow2 } = require('./config.js');
const { parseCommonArgs, printUsage } = require('./lib/commonAssetCli.js');
const { produceCommonAsset } = require('./lib/commonAssetProducer.js');

const SCOPE = 'ProduceFirstLastFrameVideo';
const USAGE = `
Usage:
  node produceFirstLastFrameVideo.js --prompt <prompt> --first-frame-url <url> --last-frame-url <url> --name <name> [--cdn-dir <cdn_dir>] [options]

Options:
  --prompt <prompt>            Text prompt for video generation.
  --prompt-file <path>         Read prompt from a UTF-8 text file instead of --prompt.
  --first-frame-url <url>      First-frame image URL accepted by Flowspace.
  --last-frame-url <url>       Last-frame image URL accepted by Flowspace.
  --name <name>                Output base name.
  --cdn-dir <path>             CDN directory. Defaults to ai-game/asset-produce/<name>.
  --work-dir <path>            Local working directory. Defaults to a temp directory.
  --keep-workdir               Keep downloaded local assets.
  --help                       Show this help.

Output:
  Uploads <name>.mov to CDN, then prints JSON with video_uri.
`;

async function main() {
  const args = parseCommonArgs(process.argv.slice(2), {
    usage: USAGE,
    required: ['prompt', 'firstFrameUrl', 'lastFrameUrl', 'name'],
    valueOptions: ['first-frame-url', 'last-frame-url'],
  });

  return produceCommonAsset({
    scope: SCOPE,
    workflow: commonVideoWorkflow2,
    params: {
      [commonVideoWorkflow2.promptNode]: args.prompt,
      [commonVideoWorkflow2.firstFrame]: args.firstFrameUrl,
      [commonVideoWorkflow2.lastFrame]: args.lastFrameUrl,
    },
    responseNodes: {
      video: commonVideoWorkflow2.responseNode,
    },
    outputs: [
      { key: 'video', fileName: (name) => `${name}.mov` },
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
