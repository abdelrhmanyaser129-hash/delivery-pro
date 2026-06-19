/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ShipmentStatus = 'pending' | 'delivered' | 'postponed' | 'no_answer' | 'rejected' | 'partial';

export interface Shipment {
  id: string;
  clientName: string;
  phone: string;
  address: string;
  orderValue: number | null;
  pieces: number | null;
  manufacturer: string; // e.g., 'ABC', 'XYZ'
  shippingCompany: string; // e.g., 'aramex', 'bosta'
  notes: string;
  date: string; // DD/MM/YYYY or YYYY-MM-DD
  status: ShipmentStatus;
  
  // Specific fields for partial delivery
  deliveredPieces?: number; // How many pieces actually delivered out of total pieces
  deliveredValue?: number;  // Paid amount for partial delivery
}

export interface WhatsAppTemplate {
  text: string;
}

export interface AppSettings {
  driverName: string;
  driverAvatar: string;
  whatsappTemplate: string;
}
