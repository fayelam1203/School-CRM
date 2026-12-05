import { CalendarWorkspace } from '../components/calendar/CalendarWorkspace'

export function CalendarOperation() {
  return (
    <CalendarWorkspace
      kind="operation"
      title="Operation Calendar"
      description="Monthly operations grid with event counts, category breakdowns, and CRUD on localStorage"
    />
  )
}
