import FormValidator from "../components/FormValidator.js";
import Card from "../components/Card.js";
import * as Constants from "../utils/Constants.js";
import PopupWithImage from "../components/PopupWithImage.js";
import PopupWithForm from "../components/PopupWithForm.js";
import UserInfo from "../components/UserInfo.js";
import Section from "../components/Section.js";
import Api from "../components/Api.js";
import "./index.css";
import PopupWithConfirm from "../components/PopupWithConfirm.js";

/*------------------------------------------------------------------*/
/*                             API                                  */
/*------------------------------------------------------------------*/

const api = new Api({
  baseUrl: "https://around-api.en.tripleten-services.com/v1",
  headers: {
    authorization: "5764b9be-6485-485e-a9f1-d6c0fb47f479",
    "Content-Type": "application/json",
  },
});

/*------------------------------------------------------------------*/
/*                          USER INFO                               */
/*------------------------------------------------------------------*/

const profileUserInfo = new UserInfo({
  nameSelector: ".profile__title",
  descriptionSelector: ".profile__description",
  avatarSelector: ".profile__image",
});

/*------------------------------------------------------------------*/
/*                          USER INFO                               */
/*------------------------------------------------------------------*/

const editFormValidator = new FormValidator(
  Constants.validationSettings,
  Constants.profileEditForm
);

editFormValidator.enableValidation();

const addFormValidator = new FormValidator(
  Constants.validationSettings,
  Constants.cardEditForm
);

addFormValidator.enableValidation();

const validateAvatarModal = new FormValidator(
  Constants.validationSettings,
  Constants.profileImageForm
);

validateAvatarModal.enableValidation();

/*------------------------------------------------------------------*/
/*                          CARD SECTION                            */
/*------------------------------------------------------------------*/

const cardSection = new Section(
  {
    renderer: (data) => {
      const card = createCard(data);
      cardSection.addItem(card);
    },
  },
  ".cards__list"
);

/*------------------------------------------------------------------*/
/*                          POPUP WITH                               */
/*------------------------------------------------------------------*/

const popupImage = new PopupWithImage({
  popupSelector: "#card-image-modal",
});

popupImage.setEventListeners();

const profileEditModal = new PopupWithForm({
  popupSelector: "#profile-edit-modal",
  handleFormSubmit: (data) => {
    handleProfileEditSubmit(data);
  },
});

profileEditModal.setEventListeners();

const addCardModal = new PopupWithForm({
  popupSelector: "#card-edit-modal",
  handleFormSubmit: (data) => {
    console.trace(data);
    addCardModal.setLoading(true);
    api
      .createCards(data)
      .then((res) => {
        cardSection.addItem(createCard(res));
        addCardModal.reset();
        addFormValidator.resetValidation();
        addCardModal.close();
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => addCardModal.setLoading(false));
  },
});

addCardModal.setEventListeners();

const editAvatarModal = new PopupWithForm({
  popupSelector: "#profile-image-modal",
  handleFormSubmit: (data) => {
    handleAvatarFormSubmit(data);
  },
});

editAvatarModal.setEventListeners();

/*------------------------------------------------------------------*/
/*                          DELETE CARD                             */
/*------------------------------------------------------------------*/

const deleteCardModal = new PopupWithConfirm(
  "#delete-card-modal",
  handleDeleteClick
);

deleteCardModal.setEventListeners();

api
  .getInitialCards()
  .then((res) => {
    cardSection.renderItems(res);
  })
  .catch((err) => {
    console.error(err);
  });

api
  .getUserInfo()
  .then((res) => {
    profileUserInfo.setUserInfo({
      title: res.name,
      description: res.about,
    });
    profileUserInfo.setUserAvatar(res.avatar);
  })
  .catch((err) => {
    console.error(err);
  });

/*------------------------------------------------------------------*/
/*                             Card                                 */
/*------------------------------------------------------------------*/

function createCard({ name, link, isLiked, _id }) {
  const card = new Card(
    { name, link },
    "#card-template",
    handleImageClick,
    handleDeleteClick,
    removeLikeCard,
    likeCard,
    _id,
    isLiked
  );
  const cardElement = card.getView();
  return cardElement;
}

/*------------------------------------------------------------------*/
/*                             Functions                            */
/*------------------------------------------------------------------*/

function openEditProfileModal() {
  profileEditModal.open();
  const currentUserInfo = profileUserInfo.getUserInfo();
  Constants.profileTitleInput.value = currentUserInfo.name;
  Constants.profileDescriptionInput.value = currentUserInfo.description;
}

function openEditCardModal() {
  addCardModal.open();
}

function openProfileImageModal() {
  editAvatarModal.open();
}

/*------------------------------------------------------------------*/
/*                          EVENT HANDLERS                            */
/*------------------------------------------------------------------*/

function handleProfileEditSubmit({ title, description }) {
  profileEditModal.setLoading(true);
  api
    .updateProfileInfo({ title, description })
    .then((res) => {
      profileUserInfo.setUserInfo({ title, description });
      profileEditModal.close();
    })
    .catch((err) => {
      console.log(err);
    })
    .finally(() => profileEditModal.setLoading(false));
}

function likeCard(card) {
  api
    .likeCard(card.getId())
    .then(() => {
      card.handleLikeIcon();
    })
    .catch((err) => {
      console.log(err);
    });
}

function removeLikeCard(card) {
  api
    .removeLikeCard(card.getId())
    .then(() => {
      card.handleLikeIcon();
    })
    .catch((err) => {
      console.log(err);
    });
}

function handleDeleteClick(card) {
  // open the delete card popup
  deleteCardModal.open();
  deleteCardModal.setSubmitCallback(() => {
    deleteCardModal.setLoading(true);
    api
      .deleteCard(card.getId())
      .then(() => {
        card.handleDeleteCard();
        deleteCardModal.close();
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => deleteCardModal.setLoading(false));
  });
}

function handleAvatarFormSubmit(link) {
  editAvatarModal.setLoading(true);
  api
    .updateAvatar(link)
    .then((data) => {
      profileUserInfo.setUserAvatar(data.avatar);
      editAvatarModal.close();
    })
    .catch((err) => {
      console.error(err);
    })
    .finally(() => editAvatarModal.setLoading(false));
}

const handleImageClick = ({ name, link }) => {
  popupImage.open({ name, link });
};

/*------------------------------------------------------------------*/
/*                          Event Listeners                          */
/*------------------------------------------------------------------*/

Constants.profileEditBtn.addEventListener("click", openEditProfileModal);

Constants.cardAddBtn.addEventListener("click", openEditCardModal);

Constants.profileImage.addEventListener("click", openProfileImageModal);

// git push