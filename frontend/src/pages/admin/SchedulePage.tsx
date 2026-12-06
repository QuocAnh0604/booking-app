import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { courtsApi } from '../../api/courts.api';
import { venuesApi } from '../../api/venues.api';
import {
  OpeningHoursForm,
  PriceForm,
  type OpeningHoursFormValues,
  type PriceFormValues,
} from '../../components/admin';
import { useToast } from '../../components/ui';
import { useCatalog } from '../../context/CatalogContext';
import type { Court } from '../../types';
import { toastOutcome } from '../../utils';

const hhmm = (time: string | null | undefined): string => time?.slice(0, 5) ?? '';

export default function SchedulePage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const { reload } = useCatalog();
  const [court, setCourt] = useState<Court | null>(null);

  useEffect(() => {
    let isCurrent = true;
    if (!id) return undefined;

    courtsApi
      .get(id)
      .then((result) => {
        if (isCurrent) setCourt(result);
      })
      .catch(() => {
        if (isCurrent) setCourt(null);
      });

    return () => {
      isCurrent = false;
    };
  }, [id]);

  const saveHours = async (values: OpeningHoursFormValues): Promise<void> => {
    if (!court) return;
    const action = venuesApi
      .update(court.venueId, { openTime: hhmm(values.open), closeTime: hhmm(values.close) })
      .then(reload);
    await toastOutcome(action, toast, 'Đã lưu giờ mở cửa.', 'Không thể lưu giờ mở cửa.');
  };

  const savePrices = async (values: PriceFormValues): Promise<void> => {
    if (!court) return;
    const peak = String(values.peak ?? '').trim();
    const action = courtsApi
      .update(court.id, {
        basePrice: Number(values.normal),
        peakPrice: peak === '' ? null : Number(peak),
        peakStart: values.peakStart || null,
        peakEnd: values.peakEnd || null,
      })
      .then((updated) => {
        setCourt((current) => (current ? { ...current, ...updated } : updated));
        return reload();
      });
    await toastOutcome(action, toast, 'Đã lưu bảng giá.', 'Không thể lưu bảng giá.');
  };

  return (
    <>
      <h2>Lịch và giá · Sân {court?.name ?? ''}</h2>
      {court && (
        <div className="grid" style={{ margin: '16px 0' }}>
          <div>
            <OpeningHoursForm
              initial={{ open: hhmm(court.venue?.openTime), close: hhmm(court.venue?.closeTime) }}
              onSubmit={saveHours}
            />
            <p className="mute" style={{ marginTop: 8 }}>
              Giờ mở cửa áp dụng cho cả khu vực {court.venue?.name}.
            </p>
          </div>
          <PriceForm
            initial={{
              normal: court.basePrice,
              peak: court.peakPrice ?? '',
              peakStart: hhmm(court.peakStart),
              peakEnd: hhmm(court.peakEnd),
            }}
            onSubmit={savePrices}
          />
        </div>
      )}
    </>
  );
}
