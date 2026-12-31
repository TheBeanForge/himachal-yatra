/** A hidden field that people never see. Only spam robots fill it in. */
export const Trap = () => (
  <div className="hp" aria-hidden="true">
    <label>
      Website
      <input name="website" tabIndex={-1} autoComplete="off" />
    </label>
  </div>
);
