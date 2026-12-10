import pc from "picocolors"
import { makdulacDucks } from "../utils/makdulac-ducks.js"

const basename = (url) => url.split("/").pop().slice(0, -4)

makdulacDucks
  .slice(804)
  .filter((c) => {
    return (
      basename(c.url) !==
      c.name
        .toLowerCase()
        .replaceAll(/\.(.)/g, " $1")
        .replaceAll(/\.|'/g, "")
        .replaceAll(/\s+/g, "_")
    )
  })
  .forEach((c) => {
    console.log(pc.yellow(c.name) + " " + pc.blue(basename(c.url)))
  })
