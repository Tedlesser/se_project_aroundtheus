import Popup from "./Popup.js";

export default class PopupWithConfirm extends Popup {
  constructor(popupSelector, handleFormSubmit) {
    super({ popupSelector });
    this._handleFormSubmit = handleFormSubmit;
    this._formPopup = this._popupElement.querySelector(".modal__form");
    this._submitBtn = this._popupElement.querySelector(".modal__button");
  }

  // set event listeners
  setEventListeners() {
    super.setEventListeners();
    this._formPopup.addEventListener("submit", (evt) => {
      evt.preventDefault();
      this._handleFormSubmit();
    });
  }

  setLoading(loading) {
    if (loading) {
      this._submitBtn.textContent = "Delete...";
    } else {
      this._submitBtn.textContent = "Yes";
    }
  }

  // set submit callback
  setSubmitCallback(handleFormSubmit) {
    // set submit handler
    this._handleFormSubmit = handleFormSubmit;
  }
}
