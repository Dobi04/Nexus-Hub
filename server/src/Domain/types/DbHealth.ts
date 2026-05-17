import { DbNode } from "../models/DbNode";

export type DbHealth = {
  status: "OK" | "DEGRADED" | "FAILOVER" | "ERROR";
  isPromoting: boolean;
  master: DbNode;
  slaves: DbNode[];
};