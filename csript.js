
const form = document.getElementById("taxiForm");
const destination = document.getElementById("destination");
const price = document.getElementById("price");
const priceRow = document.getElementById("priceRow");
const languageButton = document.getElementById("languageButton");

let language = "ar";

const translations = {
  ar: {
    pageTitle: "BON TAXI - تمبدغة",
    pricePending: "يحدد عند اختيار الوجهة",
    priceLabel: "أوقية",
  },
  fr: {
    pageTitle: "BON TAXI - Timbédra",
    pricePending: "Le prix sera affiché après choix",
    priceLabel: "UM",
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

destination.addEventListener("change", updatePrice);

languageButton.addEventListener("click", () => {
  setLanguage(language === "ar" ? "fr" : "ar");
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const selected = destination.options[destination.selectedIndex];
  const isArabic = language === "ar";
  const requestMessage = [
    isArabic ? "طلب سيارة جديدة - BON TAXI" : "Nouvelle demande de taxi - BON TAXI",
    `${isArabic ? "الاسم" : "Nom"}: ${form.elements.name.value.trim()}`,
    `${isArabic ? "رقم الهاتف" : "Téléphone"}: ${form.elements.phone.value.trim()}`,
    `${isArabic ? "نوع السيارة" : "Type de véhicule"}: ${isArabic ? "سيارة أجرة" : "Taxi"}`,
    `${isArabic ? "الوجهة" : "Destination"}: ${selected.dataset[language]}`,
    `${isArabic ? "السعر" : "Prix"}: ${price.textContent.trim()}`,
  ].join("\n");
  const whatsappUrl = `https://wa.me/22246514541?text=${encodeURIComponent(requestMessage)}`;

  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});
