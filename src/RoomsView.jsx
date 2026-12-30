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
  const [debouncedCapacity, setDebouncedCapacity] = useState('');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [fetchError, setFetchError] = useState('');

  const capacityCheck = parseCapacityFilter(capacityInput);
  const displayError = !capacityCheck.valid ? capacityCheck.error : fetchError;

  useEffect(() => {
    if (!capacityCheck.valid) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setDebouncedCapacity(capacityCheck.value);
    }, 180);
    return () => clearTimeout(timer);
  }, [capacityCheck.valid, capacityCheck.value]);

  useEffect(() => {
    if (!capacityCheck.valid) {
      return undefined;
    }

    const controller = new AbortController();
    let cancelled = false;
    setLoading(true);
    setFetchError('');

    const params = new URLSearchParams({date});
    if (debouncedCapacity) {
      params.set('minCapacity', debouncedCapacity);
    }

    fetch(`/api/rooms?${params.toString()}`, {signal: controller.signal})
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
        if (!cancelled) {
          setRooms(data);
          setHasLoaded(true);
        }
      })
      .catch((err) => {
        if (!cancelled && err.name !== 'AbortError') {
          setFetchError(err.message || 'Không tải được danh sách phòng');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [date, capacityCheck.valid, debouncedCapacity]);

  const showInitialLoading = !displayError && loading && !hasLoaded;
  const showEmptyState = !displayError && !loading && rooms.length === 0;
  const showRoomGrid = !displayError && !showInitialLoading && rooms.length > 0;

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
            aria-describedby={!capacityCheck.valid ? 'capacity-filter-error' : undefined}
          />
        </label>
      </div>

      {displayError && (
        <p id="capacity-filter-error" className="feedback error" role="alert">
          {displayError}
        </p>
      )}

      {showInitialLoading && <p className="muted-text">Đang tải danh sách phòng...</p>}

      {showEmptyState && (
        <p className="muted-text">
          {debouncedCapacity
            ? 'Không có phòng họp nào phù hợp với số người dự họp đã chọn.'
            : 'Chưa có phòng họp nào.'}
        </p>
      )}

      {showRoomGrid && (
        <div className="card-grid" aria-busy={loading}>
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
