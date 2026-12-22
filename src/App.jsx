import { useState } from 'react'
import './App.css'

const initialStatistics = [
  { id: 1, description: 'Are Food Outside, Went to gym.', date: '2025-02-22', intake: 1000, burned: 100 },
  { id: 2, description: 'Slept all day, Bad day!', date: '2025-02-21', intake: 657, burned: 254 },
  { id: 3, description: 'Ate Less, and want to gym.', date: '2025-02-19', intake: 584, burned: 500 },
]

const formatDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function App() {
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')
  const [statistics, setStatistics] = useState(initialStatistics)
  const dialogMode = dialog?.mode ?? 'add'
  const dialogId = dialog?.id

  const openAddDialog = () => {
    setDialog({
      mode: 'add',
      date: formatDate(new Date()),
      intake: '',
      burned: '',
      description: '',
    })
  }

  const openEditDialog = (statistic) => {
    setDialog({ mode: 'edit', ...statistic })
  }

  const saveStatistic = (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const statistic = {
      date: formData.get('date'),
      intake: Number(formData.get('intake')),
      burned: Number(formData.get('burned')),
      description: formData.get('description').trim(),
    }

    if (dialogMode === 'edit') {
      setStatistics((current) => current.map((item) => (
        item.id === dialogId ? { ...item, ...statistic } : item
      )))
    } else {
      setStatistics((current) => [{ id: Date.now(), ...statistic }, ...current])
    }

    setDialog(null)
    setNotice(dialogMode === 'edit' ? 'Data updated successfully' : 'Data added successfully')
    window.setTimeout(() => setNotice(''), 2600)
  }

  const deleteStatistic = (id) => {
    setStatistics((current) => current.filter((statistic) => statistic.id !== id))
  }

  const chartStatistics = statistics.slice(0, 3)

  return (
    <main className="dashboard">
      {notice && <div className="toast" role="status">{notice}</div>}

      <header className="dashboard-header">
        <h1>Health And Fitness Tracker</h1>
      </header>

      <section className="overview-panel">
        <div className="update-card">
          <h2>Update Today&apos;s Data</h2>
          <button className="add-data-button" onClick={openAddDialog}>+ Add data</button>
        </div>

        <section className="trends" aria-labelledby="trends-title">
          <h2 id="trends-title">Weekly Health Trends:</h2>
          <div className="chart">
            <div className="chart-scale" aria-hidden="true">
              <span>1600</span><span>1200</span><span>800</span><span>400</span><span>0</span>
            </div>
            <div className="chart-plot">
              {[0, 25, 50, 75, 100].map((line) => <i className="chart-gridline" style={{ top: `${line}%` }} key={line} />)}
              <div className="chart-groups">
                {chartStatistics.map((statistic) => (
                  <div className="chart-group" key={statistic.id}>
                    <div className="chart-bars">
                      <span className="chart-bar violet" style={{ height: `${Math.min(statistic.intake / 16, 100)}%` }} />
                      <span className="chart-bar mint" style={{ height: `${Math.min(statistic.burned / 16, 100)}%` }} />
                    </div>
                    <span className="chart-date">{statistic.date}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="chart-legend">
            <span><i className="legend-violet" />calorieIntake</span>
            <span><i className="legend-mint" />calorieBurned</span>
          </div>
        </section>
      </section>

      <section className="lower-grid">
        <section className="recent-section" aria-labelledby="recent-title">
          <h2 id="recent-title">Recent Health Statistics.</h2>
          <div className="statistics-card">
            {statistics.length === 0 && <p className="empty-statistics">No health data yet. Select “+ Add data” to get started.</p>}
            {statistics.map((statistic) => (
              <article className="statistics-row" key={statistic.id}>
                <div className="statistics-copy">
                  <strong>{statistic.description}</strong>
                  <span>Calories Intake = {statistic.intake} Calories Burned = {statistic.burned}</span>
                </div>
                <time dateTime={statistic.date}>{statistic.date}</time>
                <button className="stat-action delete-mark" aria-label={`Delete ${statistic.description}`} onClick={() => deleteStatistic(statistic.id)}>×</button>
                <button className="stat-action edit-mark" aria-label={`Edit ${statistic.description}`} onClick={() => openEditDialog(statistic)}>✎</button>
              </article>
            ))}
          </div>
        </section>

        <section className="overall-section" aria-labelledby="overall-title">
          <h2 id="overall-title">Overall Data:</h2>
          <div className="pie-chart" role="img" aria-label="Overall data: 57 percent calorie intake and 43 percent calories burned">
            <span className="pie-label health-label">57%</span>
            <span className="pie-label fitness-label">43%</span>
          </div>
          <div className="pie-legend">
            <span><i className="legend-violet" />Intake</span>
            <span><i className="legend-orange" />Burned</span>
          </div>
        </section>
      </section>

      {dialog && (
        <div className="dialog-backdrop" onClick={() => setDialog(null)}>
          <section
            className="data-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="data-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="data-dialog-title">
              {dialogMode === 'edit' ? "Let's see what you want to change!" : 'How Much Net Calories did you take Today?'}
            </h2>
            <form onSubmit={saveStatistic}>
              <label>
                Date:
                <input name="date" type="date" defaultValue={dialog.date} required />
              </label>
              <label>
                Calorie Intake:
                <input name="intake" type="number" min="0" placeholder="Enter Today's Calorie Intake" defaultValue={dialog.intake} required />
              </label>
              <label>
                Calorie Burned:
                <input name="burned" type="number" min="0" placeholder="Enter Today's Calorie Burned" defaultValue={dialog.burned} required />
              </label>
              <label>
                Short Description:
                <input name="description" type="text" placeholder="Enter a short description" defaultValue={dialog.description} required />
              </label>
              <div className="dialog-actions">
                <button className="submit-button" type="submit">Submit</button>
                <button className="cancel-button" type="button" onClick={() => setDialog(null)}>Cancel</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}

export default App
