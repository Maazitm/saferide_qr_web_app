export type VehicleType = 'Cab' | 'Auto' | 'Bus';

export interface VehicleDraft {
  type: VehicleType;
  number: string;
  driver: string;
  phone: string;
  photo: string;
}

export interface VehicleRecord extends VehicleDraft {
  id: string;
  createdAt: string;
  verified: boolean;
}
