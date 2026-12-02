import { Alert, Button, CircularProgress, Paper, TextField } from '@mui/material';
import {
  ArrowDownToLine, CircleCheck, FileImage, Image, ScanLine, ShieldCheck, Shuffle, Sparkles, Upload, Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PageHeading } from '../components/PageHeading';
import {
  damageLevels, defaultSeed, defectTypes, formatArea, formatRange, maxSeed,
} from '../defects/model';
import type {
  DamageLevel, DefectType, GenerationRequest, GenerationResponse, GenerationResult,
} from '../defects/model';
import { readPhoto } from '../defects/photo';
import type { Photo } from '../defects/photo';

function useObjectUrl(blob: Blob | undefined) {
  const [source, setSource] = useState<{ blob: Blob; url: string }>();
  useEffect(() => {
    if (!blob) {
      setSource(undefined);
      return;
    }
    const url = URL.createObjectURL(blob);
    setSource({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return source && source.blob === blob ? source.url : undefined;
}

function Preview({ title, Icon, url, photo, mask, downloadName }: {
  title: string; Icon: LucideIcon; url?: string; photo?: Photo; mask?: boolean; downloadName?: string;
}) {
  return (
    <figure className="preview">
      <figcaption>
        <Icon size={16} aria-hidden="true" />
        {title}
      </figcaption>
      <div className={`preview-image${mask ? ' preview-mask' : ''}${url ? ' has-image' : ''}`}>
        {url && photo ? (
          <img src={url} alt={title} width={photo.width} height={photo.height} />
        ) : (
          <Icon className="preview-empty" size={28} strokeWidth={1.5} aria-hidden="true" />
        )}
      </div>
      {url && (downloadName ? (
        <Button
          component="a"
          href={url}
          download={downloadName}
          size="small"
          className="download"
          startIcon={<ArrowDownToLine size={16} aria-hidden="true" />}
        >
          {mask ? 'Скачать маску' : 'Скачать фото'} <span className="file-format">PNG</span>
        </Button>
      ) : photo && (
        <p className="preview-size">{photo.width} × {photo.height}</p>
      ))}
    </figure>
  );
}

export function GeneratorPage() {
  const [photo, setPhoto] = useState<Photo>();
  const [result, setResult] = useState<GenerationResult>();
  const [type, setType] = useState<DefectType>('scratch');
  const [level, setLevel] = useState<DamageLevel>(1);
  const [seed, setSeed] = useState(String(defaultSeed));
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [generationError, setGenerationError] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const worker = useRef<Worker | null>(null);
  const originalUrl = useObjectUrl(photo?.file);
  const damagedUrl = useObjectUrl(result?.damaged);
  const maskUrl = useObjectUrl(result?.mask);
  const busy = loading || generating;
  const numericSeed = Number(seed);
  const validSeed = /^\d+$/.test(seed) && numericSeed > 0 && numericSeed <= maxSeed;
  const stem = photo?.file.name.replace(/\.[^.]+$/, '') || 'photo';
  const exportStem = `${stem}-${result?.settings.seed}`;
  const resultLevel = result ? damageLevels[result.settings.level] : undefined;
  const outsideRange = result && resultLevel &&
    (result.coverage < resultLevel.min || result.coverage > resultLevel.max);
  const finished = !generating && Boolean(damagedUrl && maskUrl);
  const settingsChanged = result && (
    result.settings.type !== type || result.settings.level !== level || result.settings.seed !== numericSeed
  );
  const canRepeat = finished && !settingsChanged;
  const GenerationIcon = canRepeat ? CircleCheck : Sparkles;
  let comparisonStatus = photo ? 'Ожидает генерации' : 'Загрузите фото для сравнения';
  if (finished) comparisonStatus = settingsChanged ? 'Предыдущий результат' : 'Готово · 2 файла PNG';
  if (generating) comparisonStatus = 'Генерация…';

  useEffect(() => () => worker.current?.terminate(), []);

  async function selectPhoto(file: File) {
    if (busy) return;
    setLoading(true);
    setUploadError('');
    try {
      setPhoto(await readPhoto(file));
      setResult(undefined);
      setGenerationError('');
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Не удалось открыть файл.');
    } finally {
      setLoading(false);
    }
  }

  function generate() {
    if (!photo || !validSeed || busy || worker.current) return;
    setGenerationError('');
    if (typeof OffscreenCanvas === 'undefined') {
      setGenerationError('Для генерации нужен браузер с поддержкой OffscreenCanvas.');
      return;
    }

    setGenerating(true);
    try {
      const requestWorker = new Worker(
        new URL('../defects/generate.worker.ts', import.meta.url), { type: 'module' },
      );
      worker.current = requestWorker;
      const finish = () => {
        requestWorker.terminate();
        worker.current = null;
        setGenerating(false);
      };
      requestWorker.onmessage = ({ data }: MessageEvent<GenerationResponse>) => {
        if ('result' in data) setResult(data.result);
        else setGenerationError(data.error);
        finish();
      };
      requestWorker.onerror = () => {
        setGenerationError('Не удалось запустить генерацию. Обновите страницу и попробуйте снова.');
        finish();
      };
      requestWorker.postMessage({
        photo: photo.file,
        settings: { type, level, seed: numericSeed },
      } satisfies GenerationRequest);
    } catch {
      worker.current?.terminate();
      worker.current = null;
      setGenerating(false);
      setGenerationError('Не удалось запустить генерацию. Обновите страницу и попробуйте снова.');
    }
  }

  return (
    <>
      <PageHeading
        title="Генерация дефектов"
        description="Подготовьте повреждённую копию фотографии и бинарную маску для восстановления."
        aside={<span className="local-note"><ShieldCheck size={17} aria-hidden="true" /> Обработка в браузере</span>}
      />
      <div className="generator-layout">
        <Paper variant="outlined" className="panel controls">
          <section className="upload-panel" aria-labelledby="upload-title">
            <h2 id="upload-title">Исходная фотография</h2>
            <input
              type="file"
              name="photo"
              accept="image/jpeg,image/png,.jpg,.jpeg,.png"
              aria-label="Исходная фотография"
              ref={fileInput}
              hidden
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = '';
                if (file) void selectPhoto(file);
              }}
            />
            <button
              type="button"
              className={`upload-zone${dragging ? ' is-dragging' : ''}`}
              aria-disabled={busy}
              aria-describedby={uploadError ? 'upload-error' : undefined}
              onClick={() => { if (!busy) fileInput.current?.click(); }}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = busy ? 'none' : 'copy';
                if (!busy && event.dataTransfer.types.includes('Files')) setDragging(true);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                const file = event.dataTransfer.files[0];
                if (file) void selectPhoto(file);
              }}
            >
              <span className="upload-icon">
                {loading && <CircularProgress size={20} color="inherit" aria-hidden="true" />}
                {!loading && (photo
                  ? <FileImage size={20} aria-hidden="true" />
                  : <Upload size={20} aria-hidden="true" />)}
              </span>
              <span>
                <strong>{loading ? 'Открываем фото…' : photo ? 'Заменить фото' : 'Выбрать JPG или PNG'}</strong>
                {!loading && <span className="upload-hint">или перетащите сюда</span>}
              </span>
            </button>
            <div className="file-status" role="status">
              {loading && <span className="visually-hidden">Открываем фото…</span>}
              {photo && (
                <div className="file-summary">
                  <CircleCheck size={16} aria-hidden="true" />
                  <div>
                    <strong>Фото принято</strong>
                    <span title={photo.file.name}>{photo.file.name}</span>
                  </div>
                </div>
              )}
            </div>
            {uploadError && <Alert id="upload-error" severity="error" className="inline-alert">{uploadError}</Alert>}
          </section>

          <form
            className="settings-panel"
            aria-labelledby="settings-title"
            onSubmit={(event) => { event.preventDefault(); generate(); }}
          >
            <h2 id="settings-title">Параметры дефекта</h2>
            <fieldset className="choice-group" disabled={busy}>
              <legend>Тип дефекта</legend>
              <div className="type-options">
                {defectTypes.map(({ id, label }) => (
                  <label className="choice" key={id}>
                    <input type="radio" name="type" value={id} checked={type === id} onChange={() => setType(id)} />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="choice-group" disabled={busy}>
              <legend>Уровень повреждения</legend>
              <div className="level-options">
                {damageLevels.map(({ label }, index) => (
                  <label className="choice" key={label}>
                    <input
                      type="radio" name="level" value={index} checked={level === index} aria-describedby="target-area"
                      onChange={() => setLevel(index as DamageLevel)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
              <p className="field-hint" id="target-area">Целевая площадь маски {formatRange(level)}</p>
            </fieldset>
            <div className="seed-row">
              <TextField
                id="seed"
                name="seed"
                label="Seed"
                value={seed}
                onChange={(event) => setSeed(event.target.value)}
                autoComplete="off"
                error={!validSeed}
                helperText={!validSeed ? 'Целое число от 1 до 4 294 967 295' : undefined}
                size="small"
                fullWidth
                slotProps={{
                  htmlInput: { inputMode: 'numeric', spellCheck: false, readOnly: busy },
                  formHelperText: { role: 'alert' },
                }}
              />
              <Button
                type="button"
                variant="outlined"
                className="shuffle"
                disabled={busy}
                aria-label="Случайный seed"
                title="Случайный seed"
                onClick={() => setSeed(String(crypto.getRandomValues(new Uint32Array(1))[0] || 1))}
              >
                <Shuffle size={17} aria-hidden="true" />
              </Button>
            </div>
            <Button
              type="submit"
              variant="contained"
              fullWidth
              className="generate-button"
              disabled={!photo || !validSeed}
              aria-disabled={busy}
              aria-controls="comparison"
              startIcon={generating
                ? <CircularProgress size={16} color="inherit" aria-hidden="true" />
                : <GenerationIcon size={16} aria-hidden="true" />}
            >
              {generating ? 'Генерация…' : canRepeat ? 'Сгенерировать снова' : 'Сгенерировать'}
            </Button>
            {generationError && <Alert severity="error" className="inline-alert">{generationError}</Alert>}
          </form>
        </Paper>

        <Paper component="section" variant="outlined" className="panel previews-panel" id="comparison" aria-labelledby="comparison-title">
          <div className="previews-heading">
            <h2 id="comparison-title">Сравнение изображений</h2>
            <p className={`comparison-status${finished ? ' is-ready' : ''}`} role="status">
              {finished && <CircleCheck size={16} aria-hidden="true" />}
              {comparisonStatus}
            </p>
          </div>
          {result && (
            <dl className="result-details">
              <div><dt>Площадь маски</dt><dd>{formatArea(result.coverage)}</dd></div>
              <div><dt>Seed</dt><dd>{result.settings.seed}</dd></div>
              <div>
                <dt>Дефект</dt>
                <dd>{defectTypes.find((defect) => defect.id === result.settings.type)?.label} · {resultLevel?.label.toLowerCase()}</dd>
              </div>
            </dl>
          )}
          <div className="previews-grid">
            <Preview title="Исходное фото" Icon={Image} url={originalUrl} photo={photo} />
            <Preview title="Повреждённое фото" Icon={Zap} url={damagedUrl} photo={photo} downloadName={`${exportStem}-damaged.png`} />
            <Preview title="Бинарная маска" Icon={ScanLine} url={maskUrl} photo={photo} mask downloadName={`${exportStem}-mask.png`} />
          </div>
          <div className="preview-notes">
            <p className="mask-legend"><span aria-hidden="true" /> Белые пиксели маски обозначают дефект.</p>
            {outsideRange && (
              <Alert severity="warning" className="inline-alert">
                Площадь маски вне целевого диапазона {formatRange(result.settings.level)}.
              </Alert>
            )}
          </div>
        </Paper>
      </div>
    </>
  );
}
