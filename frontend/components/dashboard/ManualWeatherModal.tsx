import type { FormEvent } from 'react';
import type { Season, TimeOfDay, WeatherType } from '@/types/Weather';

type ManualWeatherModalProps = {
    open: boolean;
    context: { weather: WeatherType | null; season: Season | null; time_of_day: TimeOfDay | null } | null;
    onClose: () => void;
    onSubmit: (values: { weather: WeatherType; season: Season; time_of_day: TimeOfDay }) => void;
};

export default function ManualWeatherModel({ open, context, onClose, onSubmit }: ManualWeatherModalProps) {
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const weather = form.get('weather');
        const season = form.get('season');
        const timeOfDay = form.get('time_of_day');

        if (
            typeof weather !== 'string' ||
            typeof season !== 'string' ||
            typeof timeOfDay !== 'string' ||
            !weather ||
            !season ||
            !timeOfDay
        ) {
            return;
        }

        onSubmit({
            weather: weather as WeatherType,
            season: season as Season,
            time_of_day: timeOfDay as TimeOfDay,
        });
    }

    return(
        <div className={`modal-overlay${open ? '' : ' hidden'}`} id="manualModal" onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
        }}>
            <div className="modal-box">
                <button type="button" className="modal-close" id="closeManualModal" onClick={onClose}>&times;</button>
                <h2 className="modal-title">Set Weather Manually</h2>
                <p className="modal-subtitle">Choose your current conditions to get matching music.</p>

                <form id="manualWeatherForm" className="modal-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="selectWeather">Weather</label>
                        <select id="selectWeather" name="weather" defaultValue={context?.weather || ''} required>
                            <option value="">— Select weather —</option>
                            <option value="sunny">☀️  Sunny</option>
                            <option value="cloudy">☁️  Cloudy</option>
                            <option value="rainy">🌧️  Rainy</option>
                            <option value="snowy">❄️  Snowy</option>
                            <option value="stormy">⛈️  Stormy</option>
                            <option value="foggy">🌫️  Foggy</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="selectSeason">Season</label>
                        <select id="selectSeason" name="season" defaultValue={context?.season || ''} required>
                            <option value="">— Select season —</option>
                            <option value="spring">🌸  Spring</option>
                            <option value="summer">🌞  Summer</option>
                            <option value="autumn">🍂  Autumn</option>
                            <option value="winter">🌨️  Winter</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="selectTime">Time of Day</label>
                        <select id="selectTime" name="time_of_day" defaultValue={context?.time_of_day || ''} required>
                            <option value="">— Select time —</option>
                            <option value="morning">🌅  Morning</option>
                            <option value="afternoon">🌤️  Afternoon</option>
                            <option value="evening">🌆  Evening</option>
                            <option value="night">🌙  Night</option>
                        </select>
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn btn-outline" id="cancelManualBtn" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary">Get Recommendations</button>
                    </div>
                </form>
            </div>
        </div>
    )
}