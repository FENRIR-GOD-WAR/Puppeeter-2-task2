const assert = require("assert");
const { Given, When, Then } = require("@cucumber/cucumber");
const {
  gotoApp,
  selectNextDay,
  selectShowtime,
  selectFirstAvailableSeat,
  selectMultipleSeats,
  isBookButtonDisabled,
  bookSelectedSeats,
  getTicketDetails,
} = require("../../lib/commands.js");

Given("я открыл расписание на завтра", async function () {
  await gotoApp(this.page);
  await selectNextDay(this.page);
});

When(
  "я выбираю сеанс фильма {string} в {string}",
  async function (movie, showtime) {
    await selectShowtime(this.page, movie, showtime);
  }
);

When("выбираю одно стандартное место", async function () {
  await selectFirstAvailableSeat(this.page, "standart");
});

When("выбираю {int} стандартных места", async function (count) {
  await selectMultipleSeats(this.page, count);
});

When("подтверждаю бронирование", async function () {
  await bookSelectedSeats(this.page);
  this.ticket = await getTicketDetails(this.page);
});

Then("я вижу страницу оплаты с фильмом {string}", async function (movie) {
  if (!this.ticket) {
    this.ticket = await getTicketDetails(this.page);
  }
  assert.ok(this.ticket.title.includes(movie));
});

Then("зал {string}", function (hall) {
  assert.strictEqual(this.ticket.hall, hall);
});

Then("время сеанса {string}", function (showtime) {
  assert.strictEqual(this.ticket.start, showtime);
});

Then("стоимость билета {string}", function (cost) {
  assert.strictEqual(this.ticket.cost, cost);
});

Then("на странице указаны {int} места", function (count) {
  const seatsPattern = new RegExp(`(?:\\d+\\/\\d+,\\s*){${count - 1}}\\d+\\/\\d+`);
  assert.match(this.ticket.seats, seatsPattern);
});

Then("кнопка {string} неактивна", async function (buttonName) {
  assert.strictEqual(buttonName, "Забронировать");
  const isDisabled = await isBookButtonDisabled(this.page);
  assert.strictEqual(isDisabled, true);
});
