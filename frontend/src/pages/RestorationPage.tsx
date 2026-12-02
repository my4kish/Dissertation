import { Paper } from '@mui/material';
import { ArrowRight, CalendarClock, Columns2, ImagePlus, WandSparkles } from 'lucide-react';
import { PageHeading } from '../components/PageHeading';

const steps = [
  { Icon: ImagePlus, title: 'Загрузить фото', description: 'Выбрать повреждённую фотографию.' },
  { Icon: WandSparkles, title: 'Восстановить', description: 'Реконструировать повреждённые участки.' },
  { Icon: Columns2, title: 'Сравнить до и после', description: 'Оценить результат рядом с исходным фото.' },
];

export function RestorationPage() {
  return (
    <div className="secondary-page">
      <PageHeading title="Восстановление" />
      <Paper component="section" variant="outlined" className="panel restoration-panel">
        <div className="restoration-heading">
          <h2>Сценарий восстановления</h2>
          <span className="restoration-status"><CalendarClock size={16} aria-hidden="true" /> Запланировано для НИРМ 2</span>
        </div>
        <ol className="restoration-steps">
          {steps.map(({ Icon, title, description }, index) => (
            <li key={title}>
              <Icon size={25} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
              {index < steps.length - 1 && <ArrowRight className="step-arrow" size={17} aria-hidden="true" />}
            </li>
          ))}
        </ol>
      </Paper>
    </div>
  );
}
