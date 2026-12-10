import readline from "readline"
import pc from "picocolors"
import { JSDOM } from "jsdom"
import logUpdate from "log-update"
import { makdulacDucks } from "../utils/makdulac-ducks.js"

async function getImageLinkFromCharacterName(characterName) {
  const response = await fetch(
    "https://duckduckgo.com/?q=" + encodeURIComponent(characterName),
  )

  if (!response.ok) {
    return null
  }

  if (!response.headers.get("content-type")?.includes("text/html")) {
    return null
  }

  const html = await response.text()
  const dom = new JSDOM(html)
  const document = dom.window.document

  const logo =
    document
      .querySelector(".header__logo")
      ?.getAttribute("data-dynamic-logo") || null

  if (!logo) {
    return null
  }

  return "https://duckduckgo.com" + logo
}

const characters = makdulacDucks.slice(804)

let i = 0
const total = characters.length
const totalDigits = total.toString().length

function pad0(num, length) {
  return num.toString().padStart(length, "0")
}

let paused = false
let resume = () => {}
let status = ""

function render() {
  logUpdate(status + (paused ? " (paused, press enter to resume)" : ""))
}

function onKeypress(str, key) {
  // raw mode disables the default Ctrl+C so handle it here
  if (key.ctrl && key.name === "c") {
    logUpdate.done()
    process.exit(130)
  }

  if (key.name === "return" || key.name === "enter") {
    paused = !paused
    render()
    if (!paused) resume()
  }
}

if (process.stdin.isTTY) {
  readline.emitKeypressEvents(process.stdin)
  process.stdin.setRawMode(true)
  process.stdin.on("keypress", onKeypress)
  process.stdin.resume()
}

for (const { name } of characters) {
  if (paused) {
    await new Promise((r) => (resume = r))
  }

  status = pad0(++i, totalDigits) + "/" + total + " " + name
  render()

  const imageLink = await getImageLinkFromCharacterName(name)
  if (!imageLink) {
    logUpdate.persist(pc.red("No logo found for: " + name))
    render()
  }
}

logUpdate.done()

// release stdin so the process can exit
if (process.stdin.isTTY) {
  process.stdin.off("keypress", onKeypress)
  process.stdin.setRawMode(false)
  process.stdin.pause()
}
