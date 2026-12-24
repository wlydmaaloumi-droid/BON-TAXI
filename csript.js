
const form = document.getElementById("taxiForm");
const destination = document.getElementById("destination");
const price = document.getElementById("price");
const priceRow = document.getElementById("priceRow");
const message = document.getElementById("message");
const languageButton = document.getElementById("languageButton");

let language = "ar";

const translations = {
  ar: {
    pageTitle: "BON TAXI - تمبدغة",
    pricePending: "يحدد عند اختيار الوجهة",
    priceLabel: "أوقية",
    success: "تم تسجيل طلبك بنجاح. سنتواصل معك قريباً.",
  },
  fr: {
    pageTitle: "BON TAXI - Timbédra",
    pricePending: "Le prix sera affiché après choix",
    priceLabel: "UM",
    success: "Votre demande a été enregistrée. Nous vous contacterons bientôt.",
  },
};

function setLanguage(nextLanguage) {
  language = nextLanguage;
  document.documentElement.lang = nextLanguage;
  document.documentElement.dir = nextLanguage === "ar" ? "rtl" : "ltr";
  document.title = translations[nextLanguage].pageTitle;

  document.querySelectorAll("[data-ar][data-fr]").forEach((element) => {
    element.textContent = element.dataset[nextLanguage];
  });

  updatePrice();
}

function updatePrice() {
  const selected = destination.options[destination.selectedIndex];
  const amount = selected?.dataset.price;

  if (!amount) {
    price.textContent = translations[language].pricePending;
    priceRow.classList.remove("has-price");
    return;
  }

  price.textContent = `${amount} ${translations[language].priceLabel}`;
  priceRow.classList.add("has-price");
}

destination.addEventListener("change", () => {
  message.textContent = "";
  updatePrice();
});

languageButton.addEventListener("click", () => {
  setLanguage(language === "ar" ? "fr" : "ar");
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  message.textContent = translations[language].success;
  form.reset();
  updatePrice();
});
