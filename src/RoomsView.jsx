import {useEffect, useState} from 'react';
import DateField from './DateField.jsx';

function parseCapacityFilter(rawValue) {
  const trimmed = rawValue.trim();
  if (trimmed === '') {
    return {valid: true, value: ''};
  }
  const parsed = Number(trimmed);
  if (!/^\d+$/.test(trimmed) || !Number.isSafeInteger(parsed) || parsed < 1) {
    return {
      valid: false,
      error: 'Vui lòng nhập số người dự họp là số nguyên dương (ví dụ: 8).',
    };
  }
  return {valid: true, value: String(parsed)};
}

export default function RoomsView({onBookRoom}) {
  const [date, setDate] = useState('2027-03-15');
  const [capacityInput, setCapacityInput] = useState('');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const capacityCheck = parseCapacityFilter(capacityInput);

  useEffect(() => {
    if (!capacityCheck.valid) {
      setLoading(false);
      setError(capacityCheck.error);
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    const params = new URLSearchParams({date});
    if (capacityCheck.value) {
      params.set('minCapacity', capacityCheck.value);
    }

    fetch(`/api/rooms?${params.toString()}`)
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(data?.error || 'Không tải được danh sách phòng');
        }
        if (!Array.isArray(data)) {
          throw new Error('Dữ liệu danh sách phòng không hợp lệ');
        }
        return data;
      })
      .then((data) => {
        if (!cancelled) setRooms(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Không tải được danh sách phòng');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [date, capacityCheck.valid, capacityCheck.value, capacityCheck.error]);

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="filter-bar">
        <DateField
          value={date}
          onChange={setDate}
          prefix="Ngày: "
          className="date-pill"
          ariaLabel="Lọc theo ngày"
        />
        <label className="capacity-filter" htmlFor="capacity-filter-input">
          <span className="capacity-filter-label">Số người dự họp:</span>
          <input
            id="capacity-filter-input"
            type="text"
            inputMode="numeric"
            className={`capacity-filter-input${!capacityCheck.valid ? ' is-invalid' : ''}`}
            value={capacityInput}
            onChange={(event) => setCapacityInput(event.target.value)}
            placeholder="Tất cả"
            aria-label="Lọc theo số người dự họp"
            aria-invalid={!capacityCheck.valid}
          />
        </label>
      </div>

      {error && (
        <p className="feedback error" role="alert">
          {error}
        </p>
      )}

      {!error && loading && <p className="muted-text">Đang tải danh sách phòng...</p>}

      {!error && !loading && rooms.length === 0 && (
        <p className="muted-text">Không có phòng họp nào phù hợp với số người dự họp đã chọn.</p>
      )}

      {!error && !loading && rooms.length > 0 && (
        <div className="card-grid">
          {rooms.map((room) => {
            const slots = room.bookedSlots || [];
            return (
              <article key={room.id} className="card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="slot-list">
                  {slots.length === 0 ? (
                    <p className="slot-empty">Còn trống cả ngày</p>
                  ) : (
                    slots.map((slot, index) => (
                      <p key={`${slot.startTime}-${slot.endTime}-${index}`} className="slot-booked">
                        {slot.startTime}–{slot.endTime} đã đặt
                      </p>
                    ))
                  )}
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(String(room.id), date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
