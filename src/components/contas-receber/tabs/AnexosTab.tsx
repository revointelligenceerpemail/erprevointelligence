import React, { useMemo } from 'react';
import { AttachmentManager } from '../../ui/AttachmentManager';
import { ContaReceberAnexo } from '../../../types';
import { ContasReceberService } from '../../../services/ContasReceberService';

interface AnexosTabProps {
  contaId?: string;
  anexos: ContaReceberAnexo[];
  setFormData: React.Dispatch<React.SetStateAction<any>>;
}

export const AnexosTab: React.FC<AnexosTabProps> = ({ contaId, anexos, setFormData }) => {
  const contasReceberService = useMemo(() => new ContasReceberService(), []);

  return (
    <AttachmentManager<ContaReceberAnexo>
      entityId={contaId}
      attachments={anexos}
      setFormData={setFormData}
      uploadService={contasReceberService.uploadAnexo}
      deleteService={contasReceberService.deleteAnexo}
      getPublicUrlService={contasReceberService.getAnexoPublicUrl}
    />
  );
};
