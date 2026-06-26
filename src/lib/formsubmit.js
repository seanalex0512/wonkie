
export const FORM_EMAIL = "wonkie.hello@gmail.com";

export function submitForm(email, data) {
  return fetch(`https://formsubmit.co/ajax/${email}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(data),
  }).then((res) => {
    if (!res.ok) throw new Error("Form submission failed");
    return res.json();
  });
}
