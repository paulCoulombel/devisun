import { z } from 'zod'

export const createConsentInputSchema = z.discriminatedUnion(
  'isLinkyUsagePoint',
  [
    z.object({
      guestInvitationId: z.string().uuid(),
      isLinkyUsagePoint: z.literal(true),
    }),
    z.object({
      guestInvitationId: z.string().uuid(),
      isLinkyUsagePoint: z.literal(false),
      guestData: z.discriminatedUnion('isProfessional', [
        z.object({
          isProfessional: z.literal(true),
          typeOfEntity: z.enum([
            'localCollectivity',
            'company',
            'federation',
            'association',
          ]),
          siret: z
            .string()
            .min(14)
            .max(14)
            .regex(/^[0-9]{14}$/),
          companyName: z.string().min(1),
          socialDenomination: z.string().min(1),
          address: z.string().min(1),
          postalCode: z
            .string()
            .min(5)
            .max(5)
            .regex(/^[0-9]{5}$/),
          city: z.string().min(1),
          lastName: z.string().min(1),
          firstName: z.string().min(1),
          gender: z.enum(['male', 'female', 'other']),
          isAuthorized: z.literal(true),
        }),
        z.object({
          isProfessional: z.literal(false),
          gender: z.enum(['male', 'female', 'other']),
          lastName: z.string().min(1),
          firstName: z.string().min(1),
          address: z.string().min(1),
          postalCode: z
            .string()
            .min(5)
            .max(5)
            .regex(/^[0-9]{5}$/),
          city: z.string().min(1),
          phone: z
            .string()
            .min(1)
            .regex(/^((\+)33|0|0033)[1-9](\d{2}){4}$/),
          email: z.string().min(1).email(),
        }),
      ]),
      signature: z.string().min(1),
      usagePointIds: z.array(z.string()).min(1),
    }),
  ],
)
export type CreateConsentInput = z.infer<typeof createConsentInputSchema>

export type EnedisAccessTokenResponse = {
  access_token: string
}
export type EnedisIdentityResponse = {
  customer_id: string
  identity: {
    natural_person: {
      title: string
      //cspell:words firstname lastname
      firstname?: string
      lastname: string
    }
    legal_entity: {
      name: string
      trading_name: string
      business: string
      industry: string
      siret_number: string
    }
  }
}

export type EnedisContactResponse = {
  customer_id: string
  contact_data: {
    phone?: string
    email?: string
  }
}

export type EnedisAddressResponse = {
  customer: {
    customer_id: string
    usage_points: {
      usage_point: {
        usage_point_id: string
        usage_point_status: string
        meter_type: string
        usage_point_addresses: {
          street: string
          locality?: string
          postal_code: string
          //cspell:words insee
          insee_code: string
          city: string
          country: string
          geo_points?: {
            latitude: string
            longitude: string
            altitude: string
          }
        }
      }
    }[]
  }
}

export type EnedisContractResponse = {
  customer: {
    customer_id: string
    usage_points: {
      usage_point: {
        usage_point_id: string
        usage_point_status: string
        meter_type: string
      }
      contracts: {
        segment: string
        subscribed_power: string
        last_activation_date: string
        distribution_tariff: string
        // cspell:word offpeak
        offpeak_hours: string
        contract_type: string
        contract_status: string
        last_distribution_tariff_change_date: string
      }
    }[]
  }
}

export type EnedisDailyConsumptionResponse = {
  meter_reading: {
    usage_point_id: string
    start: string
    end: string
    quality: string
    reading_type: {
      unit: string
      measurement_kind: string
      aggregate: string
      measuring_period: string
    }
    interval_reading: {
      value: string
      date: string
    }[]
  }
}

export type EnedisConsumptionResponse = {
  meter_reading: {
    usage_point_id: string
    interval_reading: {
      value: string
      date: string
      interval_length: string
    }[]
  }
}

export const sendInvitationLinkInputSchema = z.object({
  email: z.string().email(),
  isLinkyUsagePoint: z.boolean(),
})
