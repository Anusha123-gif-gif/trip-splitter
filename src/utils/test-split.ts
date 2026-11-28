import { calculateShares } from "./split";

console.log(
  calculateShares(10000, {
    type: "equal",
    memberIds: ["m1", "m2", "m3"]
  })
);