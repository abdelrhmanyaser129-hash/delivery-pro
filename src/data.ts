/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Shipment, AppSettings } from './types';

export const INITIAL_SHIPMENTS: Shipment[] = [];

export const DEFAULT_SETTINGS: AppSettings = {
  driverName: 'أحمد',
  driverAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA-XvRPVgO3SkVeAZFhCD32LPURDJzpKs2yJDqeqZEed5Mp_Gq__3Tlsoonw7APloYW278SuvYQIPfCLcd9UkuddyWwEUoxcyZbhA60huinRJGIcANN6ttNa6G1Vj2H5knmOgOekBY13vBVsVzni_rrZoWOa65LRAbAsuRMYfQtlvXYUvpwqsmJFiSJk8PtaRwuJZBSbHj-ZTs2gO6iIbQbc9s9aFKlG1YPuWdi2kUeCfTTQGReZPqZ',
  whatsappTemplate: `السلام عليكم يا {اسم_العميل}
مع حضرتك مندوب الشحن.
حضرتك موجود اليوم لاستلام الطلب؟
شكراً لحضرتك.`
};
