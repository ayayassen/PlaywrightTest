import { expect } from "@playwright/test";
import type { SearchActions } from "./search.actions";

export class SearchAssertions {
  constructor(private readonly actions: SearchActions) {}

  async logoIsVisible()      { await expect(this.actions.logoLink()).toBeVisible(); }
  async searchBtnIsVisible() { await expect(this.actions.searchBtn()).toBeVisible(); }
}
