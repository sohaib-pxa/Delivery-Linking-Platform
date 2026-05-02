import API_URL, { getAuthHeaders, requestJson } from "./http";

export const addContact = async (contactUserId) => {
  return requestJson(
    `${API_URL}/chat/contacts/add`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ contactUserId }),
    },
    { fallbackMessage: "Failed to add contact", authAware: true }
  );
};

export const sendMessage = async (receiverId, text, image) => {
  return requestJson(
    `${API_URL}/chat/messages/${receiverId}`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ text, image }),
    },
    { fallbackMessage: "Failed to send message", authAware: true }
  );
};

export const getContacts = async () => {
  return requestJson(
    `${API_URL}/chat/contacts`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    },
    { fallbackMessage: "Failed to load contacts", authAware: true }
  );
};
