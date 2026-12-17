/** Shape of the personal information form as the user fills it in. */
export interface PersonalInformationForm {
  title: string;
  /** Single field; split into first/last name when the payload is built. */
  fullName: string;
  /** Local part only - the +971 dial code is added when submitting. */
  mobileNumber: string;
  emailAddress: string;
   /** What the applicant read off the CAPTCHA image; checked by the service. */
  captchaAnswer: string;
}

export type PersonalInformationErrors = Partial<Record<keyof PersonalInformationForm, string>>;