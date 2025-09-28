import React, { useMemo } from 'react';
import { AttachmentManager } from '../../ui/AttachmentManager';
import { Anexo } from '../../../types';
import { ClienteService } from '../../../services/ClienteService';

interface AnexosTabProps {
  entityId?: string;
  attachments: Anexo[];
  setFormData: React.Dispatch<React.SetStateAction<any>>;
}

export const AnexosTab: React.FC<AnexosTabProps> = ({ entityId, attachments, setFormData }) => {
  const clienteService = useMemo(() => new ClienteService(), []);

  return (
    <AttachmentManager<Anexo>
      entityId={entityId}
      attachments={attachments}
      setFormData={setFormData}
      uploadService={clienteService.uploadAnexo}
      deleteService={clienteService.deleteAnexo}
      getPublicUrlService={clienteService.getAnexoPublicUrl}
    />
  );
};
