const BASE_URL = "http://qamid.tmweb.ru/client";

async function clickElement(page, selector) {
  await page.waitForSelector(selector);
  await page.click(selector);
}

async function getText(page, selector) {
  await page.waitForSelector(selector);
  return page.$eval(selector, (element) => element.textContent.trim());
}

async function gotoApp(page, path = "/index.php") {
  await page.goto(`${BASE_URL}${path}`, { waitUntil: "networkidle2" });
}

async function selectNextDay(page) {
  await page.waitForSelector(".page-nav__day");

  const clicked = await page.evaluate(() => {
    const today = document.querySelector(".page-nav__day_today");
    const nextDay = today?.nextElementSibling;

    if (!nextDay?.classList.contains("page-nav__day")) {
      return false;
    }

    nextDay.click();
    return true;
  });

  if (!clicked) {
    throw new Error("Next day is not available in the schedule");
  }

  await page.waitForFunction(() => {
    const chosen = document.querySelector(".page-nav__day_chosen");
    return chosen && !chosen.classList.contains("page-nav__day_today");
  });
}

async function selectShowtime(page, movieTitle, showtime) {
  await page.waitForSelector("section.movie");

  const clicked = await page.evaluate(
    (title, time) => {
      const sections = [...document.querySelectorAll("section.movie")];
      const section = sections.find((item) => {
        const heading = item.querySelector(".movie__title");
        return heading && heading.textContent.includes(title);
      });

      if (!section) {
        return false;
      }

      const link = [...section.querySelectorAll(".movie-seances__time")].find(
        (item) => item.textContent.trim() === time
      );

      if (!link || link.classList.contains("acceptin-button-disabled")) {
        return false;
      }

      link.click();
      return true;
    },
    movieTitle,
    showtime
  );

  if (!clicked) {
    throw new Error(`Showtime "${showtime}" for "${movieTitle}" is not available`);
  }

  await page.waitForFunction(
    () => window.location.pathname.includes("hall.php"),
    { timeout: 15000 }
  );
  await page.waitForSelector(".buying-scheme__wrapper");
}

async function selectFirstAvailableSeat(page, seatType = "standart") {
  const selector =
    seatType === "vip"
      ? ".buying-scheme__row .buying-scheme__chair_vip:not(.buying-scheme__chair_taken)"
      : ".buying-scheme__row .buying-scheme__chair_standart:not(.buying-scheme__chair_taken)";

  await page.waitForSelector(selector);
  await clickElement(page, selector);
}

async function selectMultipleSeats(page, count = 2) {
  const selected = await page.evaluate((seatsCount) => {
    const seats = [
      ...document.querySelectorAll(
        ".buying-scheme__row .buying-scheme__chair_standart:not(.buying-scheme__chair_taken)"
      ),
    ];

    if (seats.length < seatsCount) {
      return seats.length;
    }

    for (let i = 0; i < seatsCount; i += 1) {
      seats[i].click();
    }

    return document.querySelectorAll(".buying-scheme__chair_selected").length;
  }, count);

  if (selected < count) {
    throw new Error(`Not enough free seats: need ${count}, found ${selected}`);
  }
}

async function isBookButtonDisabled(page) {
  await page.waitForSelector(".acceptin-button");
  return page.$eval(".acceptin-button", (button) => button.disabled);
}

async function bookSelectedSeats(page) {
  await page.waitForFunction(
    () => !document.querySelector(".acceptin-button").disabled,
    { timeout: 5000 }
  );

  await Promise.all([
    page.waitForFunction(
      () => window.location.pathname.includes("payment.php"),
      { timeout: 15000 }
    ),
    clickElement(page, ".acceptin-button"),
  ]);

  await page.waitForSelector(".ticket__check-title");
}

async function getTicketDetails(page) {
  return {
    title: await getText(page, ".ticket__title"),
    seats: await getText(page, ".ticket__chairs"),
    hall: await getText(page, ".ticket__hall"),
    start: await getText(page, ".ticket__start"),
    cost: await getText(page, ".ticket__cost"),
  };
}

module.exports = {
  gotoApp,
  selectNextDay,
  selectShowtime,
  selectFirstAvailableSeat,
  selectMultipleSeats,
  isBookButtonDisabled,
  bookSelectedSeats,
  getTicketDetails,
};
