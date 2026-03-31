// types/communicators.ts

import { Prisma } from "@/app/generated/prisma/client";


export type Communicator = Prisma.OtherCommunicatorGetPayload<{}>;

export interface CommunicatorForm {
  name:        string;
  phone:       string;
  email:       string;
  companyName: string;
  address:     string;
  country:     string;
  state:       string;
  district:    string;
  taluka:      string;
  city:        string;
  pincode:     string;
}

export const emptyCommunicatorForm: CommunicatorForm = {
  name:        "",
  phone:       "",
  email:       "",
  companyName: "",
  address:     "",
  country:     "",
  state:       "",
  district:    "",
  taluka:      "",
  city:        "",
  pincode:     "",
};