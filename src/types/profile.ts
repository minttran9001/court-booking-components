export type ImageAsset = {
  id: number;
  url: string;
  publicId: string;
};

export type Profile = {
  id: number;
  email: string;
  name: string;
  phoneNumber: string;
  address: string;
  dateOfBirth: string | null;
  avatar: ImageAsset | null;
};
