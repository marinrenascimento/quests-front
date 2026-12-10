import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import { ConfirmModal } from '@/components/organisms/ConfirmModal';
import { DetailsEditTemplate } from '@/components/templates/DetailsEditTemplate';
import { DISCARD_EXAM_EDIT_CONFIRM_CONTENT, EDIT_EXAM_CONTENT } from '@/constants/exams';
import { BACK_LABEL } from '@/constants/helpContent';
import { useDetailsEditForm } from '@/hooks/useDetailsEditForm';
import { useExams } from '@/hooks/useExams';
import { useLeaveConfirm } from '@/hooks/useLeaveConfirm';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';

/**
 * Editar Prova, aberto pela caneta do cabeçalho de Questões da Prova (RN-382). Só as provas do
 * usuário: a de vestibular (ou um id que não existe) mostra "Prova Não Encontrada".
 */
export default function EditExamScreen() {
  const router = useRouter();
  const { provaId } = useLocalSearchParams<{ provaId: string }>();
  const { exams, updateExam } = useExams();
  const guard = useSubmitGuard();
  const exam = exams.find((item) => item.id === provaId);
  const form = useDetailsEditForm({
    initialValues: { name: exam?.title ?? '', description: '' },
    nameRequiredMessage: EDIT_EXAM_CONTENT.nameRequired,
  });
  const [confirmVisible, setConfirmVisible] = useState(false);
  const openConfirm = useCallback(() => setConfirmVisible(true), []);
  // Voltar do Android e gesto: perguntam só com alteração não salva
  useLeaveConfirm({ enabled: form.hasChanges, onRequestLeave: openConfirm });

  const handleLeave = () => {
    // Volta para Questões da Prova; aberta sem histórico (ex.: link direto), vai para ela
    if (router.canDismiss()) {
      router.back();
    } else {
      router.replace({ pathname: '/(tabs)/provas/[provaId]', params: { provaId } });
    }
  };

  // Seta e "Cancelar": sem alteração, saem direto; com alteração não salva, perguntam antes
  const requestLeave = form.hasChanges ? openConfirm : handleLeave;

  return (
    <>
      <DetailsEditTemplate
        content={EDIT_EXAM_CONTENT}
        form={form}
        onSave={() => {
          const values = form.submit();
          if (values && exam) {
            // Salva no back; Minhas Provas, Questões da Prova e a realização já leem o nome novo.
            // Com erro, o aviso aparece e o campo continua como estava.
            guard(async () => {
              if (await updateExam(exam.id, values.name)) handleLeave();
            });
          }
        }}
        onCancel={requestLeave}
        onBack={requestLeave}
        notFoundMessage={exam ? undefined : EDIT_EXAM_CONTENT.notFoundMessage}
        backLabel={BACK_LABEL}
      />
      <ConfirmModal
        visible={confirmVisible}
        title={DISCARD_EXAM_EDIT_CONFIRM_CONTENT.title}
        confirmLabel={DISCARD_EXAM_EDIT_CONFIRM_CONTENT.confirmLabel}
        cancelLabel={DISCARD_EXAM_EDIT_CONFIRM_CONTENT.cancelLabel}
        // Fecha antes de navegar; as alterações são descartadas
        onConfirm={() => {
          setConfirmVisible(false);
          handleLeave();
        }}
        onCancel={() => setConfirmVisible(false)}
      />
    </>
  );
}
