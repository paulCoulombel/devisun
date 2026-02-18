import { Button } from '@/components/ui/button'
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaTitle,
  CredenzaTrigger,
} from '@/components/ui/credenza'
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { prisma } from '@/lib/prisma'
import { gunzipSync } from 'zlib'

async function getDataConsoElecConsent() {
  const consents = await prisma.dataConsoElecConsent.findMany({
    where: {
      isActive: false,
    },
  })

  return consents
}

function SignatureViewer({ signature }: { signature: Uint8Array }) {
  // Decompress the signature from gzipped Uint8Array
  const decompressed = gunzipSync(signature).toString('utf8')

  return (
    <Credenza>
      <CredenzaTrigger asChild>
        <Button variant="outline" size="sm">
          View Signature
        </Button>
      </CredenzaTrigger>
      <CredenzaTitle>{''}</CredenzaTitle>
      <CredenzaDescription>{''}</CredenzaDescription>
      <CredenzaContent className="p-6">
        <div className="flex flex-col items-center space-y-4">
          <h3 className="text-lg font-semibold">Signature</h3>
          <div className="rounded border border-gray-300 bg-white p-4">
            <img
              src={decompressed}
              alt="Signature"
              className="max-h-96 max-w-full"
            />
          </div>
        </div>
      </CredenzaContent>
    </Credenza>
  )
}

export default async function Page() {
  const consents = await getDataConsoElecConsent()

  return (
    <div className="p-10">
      <h1 className="mb-6 text-2xl font-bold">DataConsoElec Consents</h1>
      {consents.length === 0 ? (
        <p>No inactive consents found.</p>
      ) : (
        <div className="overflow-x-auto">
          <Table className="min-w-full border-collapse border border-gray-200">
            <TableHeader>
              <TableRow>
                <TableCell className="border border-gray-300 px-4 py-2">
                  State
                </TableCell>
                <TableCell className="border border-gray-300 px-4 py-2">
                  Organization Id
                </TableCell>
                <TableCell className="border border-gray-300 px-4 py-2">
                  First Name
                </TableCell>
                <TableCell className="border border-gray-300 px-4 py-2">
                  Last Name
                </TableCell>
                <TableCell className="border border-gray-300 px-4 py-2">
                  Email
                </TableCell>
                <TableCell className="border border-gray-300 px-4 py-2">
                  Phone
                </TableCell>
                <TableCell className="border border-gray-300 px-4 py-2">
                  Gender
                </TableCell>
                <TableCell className="border border-gray-300 px-4 py-2">
                  Address
                </TableCell>
                <TableCell className="border border-gray-300 px-4 py-2">
                  Professional
                </TableCell>
                <TableCell className="border border-gray-300 px-4 py-2">
                  Company Info
                </TableCell>
                <TableCell className="border border-gray-300 px-4 py-2">
                  Usage Point IDs
                </TableCell>
                <TableCell className="border border-gray-300 px-4 py-2">
                  Created At
                </TableCell>
                <TableCell className="border border-gray-300 px-4 py-2">
                  Consent Duration
                </TableCell>
                <TableCell className="border border-gray-300 px-4 py-2">
                  Signature
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {consents.map((consent, index) => (
                <TableRow key={consent.state + index}>
                  <TableCell className="border border-gray-300 px-4 py-2">
                    {consent.state}
                  </TableCell>
                  <TableCell className="border border-gray-300 px-4 py-2">
                    {consent.organizationId}
                  </TableCell>
                  <TableCell className="border border-gray-300 px-4 py-2">
                    {consent.firstName}
                  </TableCell>
                  <TableCell className="border border-gray-300 px-4 py-2">
                    {consent.lastName}
                  </TableCell>
                  <TableCell className="border border-gray-300 px-4 py-2">
                    {consent.email || '-'}
                  </TableCell>
                  <TableCell className="border border-gray-300 px-4 py-2">
                    {consent.phone || '-'}
                  </TableCell>
                  <TableCell className="border border-gray-300 px-4 py-2">
                    {consent.gender}
                  </TableCell>
                  <TableCell className="border border-gray-300 px-4 py-2">
                    <div className="text-sm">
                      <div>{consent.streetAddress}</div>
                      <div>
                        {consent.postalCode} {consent.city}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="border border-gray-300 px-4 py-2">
                    {consent.isProfessional ? 'Yes' : 'No'}
                  </TableCell>
                  <TableCell className="border border-gray-300 px-4 py-2">
                    {consent.isProfessional ? (
                      <div className="text-sm">
                        <div>
                          <strong>Type:</strong> {consent.typeOfEntity || '-'}
                        </div>
                        <div>
                          <strong>SIRET:</strong> {consent.siret || '-'}
                        </div>
                        <div>
                          <strong>Company:</strong> {consent.companyName || '-'}
                        </div>
                        <div>
                          <strong>Social:</strong>{' '}
                          {consent.socialDenomination || '-'}
                        </div>
                        <div>
                          <strong>Authorized:</strong>{' '}
                          {consent.isAuthorized ? 'Yes' : 'No'}
                        </div>
                      </div>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell className="border border-gray-300 px-4 py-2">
                    {consent.usagePointId?.join(', \n') || '-'}
                  </TableCell>
                  <TableCell className="border border-gray-300 px-4 py-2">
                    {consent.createdAndConsentedAt.toLocaleDateString()}
                  </TableCell>
                  <TableCell className="border border-gray-300 px-4 py-2">
                    {consent.consentDuration}
                  </TableCell>
                  <TableCell className="border border-gray-300 px-4 py-2">
                    {consent.signature ? (
                      <SignatureViewer signature={consent.signature} />
                    ) : (
                      '-'
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
