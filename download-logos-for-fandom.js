process.chdir(import.meta.dirname)

import fs from "fs"
import { pipeline } from "node:stream/promises"

import prompts from "prompts"

const { wiki } = await prompts(
  {
    name: "wiki",
    type: "select",
    message: "Select Fandom Wiki",
    choices: [
      { title: "Logos", value: "logos" },
      { title: "Fictional Crossover", value: "fictionalcrossover" },
    ],
  },
  { onCancel: () => process.exit() },
)

const notInFandomFile = "temp/not-in-fandom-" + wiki + ".json"
const logosDir = "temp/not-in-fandom-" + wiki

if (!fs.existsSync(notInFandomFile)) {
  console.error(notInFandomFile + " not found")
  process.exit(1)
}

const notInFandom = JSON.parse(fs.readFileSync(notInFandomFile, "utf-8"))

if (!fs.existsSync(logosDir)) fs.mkdirSync(logosDir)

async function downloadImage(url, outputPath) {
  const response = await fetch(url)

  if (!response.ok || !response.body) {
    await response.body?.cancel()
    throw new Error(
      "Failed to fetch image: " + response.status + " " + response.statusText,
    )
  }

  const fileStream = fs.createWriteStream(outputPath)
  await pipeline(response.body, fileStream)
}

for (const duck of notInFandom) {
  console.log("Downloading image for " + duck.name)
  await downloadImage(duck.url, logosDir + "/DuckDuckGo " + duck.name + ".png")
}
