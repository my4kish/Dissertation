import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { BookOpen } from 'lucide-react';
import { PageHeading } from '../components/PageHeading';
import experiment from '../data/experiments.json';

const decimal = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2 });

export function ExperimentsPage() {
  const { maskSize, rows, seed, source, total, trialsPerCombination } = experiment;

  return (
    <div className="secondary-page">
      <PageHeading
        title="Эксперименты"
        description="В статье считали, у скольких масок доля белых пикселей попала в диапазон выбранного уровня повреждения."
      />
      <Paper component="section" variant="outlined" className="panel experiment-panel">
        <h2 id="experiment-title">Попадание площади маски в целевой диапазон</h2>
        <p className="panel-subtitle" id="experiment-method">
          Маски {maskSize.join(' × ')}&nbsp;px · {trialsPerCombination} испытаний на сочетание типа и уровня · seed {seed}
        </p>
        <TableContainer className="experiment-table">
          <Table size="small" aria-labelledby="experiment-title" aria-describedby="experiment-method experiment-retry">
            <TableHead>
              <TableRow>
                <TableCell scope="col">Тип дефекта</TableCell>
                <TableCell scope="col" align="right">С первого раза</TableCell>
                <TableCell scope="col" align="right">После отбора</TableCell>
                <TableCell scope="col" align="right">Попыток в среднем</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[...rows, total].map((row) => (
                <TableRow key={row.defect} className={row === total ? 'total-row' : undefined}>
                  <TableCell component="th" scope="row">{row.defect}</TableCell>
                  <TableCell align="right">{row.firstPass} / {row.trials}</TableCell>
                  <TableCell align="right">{row.afterSelection} / {row.trials}</TableCell>
                  <TableCell align="right">{decimal.format(row.meanAttempts)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <p className="table-note" id="experiment-retry">Если площадь маски выходила за пределы диапазона, её генерировали повторно.</p>
      </Paper>
      <div className="article-source">
        <BookOpen size={20} aria-hidden="true" />
        <div>
          <h2>Источник</h2>
          <p>{source.author}. <cite lang="kk">{source.title}</cite>. Таблица {source.table}, с. {source.page}.</p>
        </div>
      </div>
    </div>
  );
}
