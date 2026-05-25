const { setWorldConstructor, World } = require("@cucumber/cucumber");
const puppeteer = require("puppeteer");

class CinemaWorld extends World {
  async openBrowser() {
    this.browser = await puppeteer.launch({
      headless: false,
      slowMo: 300,
      defaultViewport: null,
      args: ["--start-maximized"],
    });
    this.page = await this.browser.newPage();
    await this.page.setDefaultNavigationTimeout(60000);
    await this.page.setDefaultTimeout(30000);
  }

  async closeBrowser() {
    if (this.page) {
      await this.page.close();
    }
    if (this.browser) {
      await this.browser.close();
    }
  }
}

setWorldConstructor(CinemaWorld);
