'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import Icon from '@/components/ui/Icon';
import Reference from '@/components/ui/Reference';
import { portalCall } from '@/lib/portalClient';
import { IMPORTANCE, goalSourceNote, goalStyle, goalsPayload, importanceOf } from '@/lib/shop';

/**
 * The patient's health goals on the Shop screen: shown as chips, and changed
 * in place. A goal is picked with one tap and given one of three words of
 * importance; the admin turns those into the 1-10 rating its ranking reads.
 *
 * The goals on offer are the ones the site's quiz offers (`available_goals`),
 * so the portal never invents a goal the suggestions could not serve. Saving
 * re-renders the page, which re-ranks the suggestions on the server.
 */
export default function GoalPicker({ goals, source, available, max }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [picked, setPicked] = useState(() => goals.map(({ slug, name, rating }) => ({ slug, name, rating })));
  const [stage, setStage] = useState('idle'); // idle | busy | error
  const [error, setError] = useState(null);

  const pickedSlugs = new Set(picked.map((goal) => goal.slug));
  const full = picked.length >= max;

  function toggle(goal) {
    setPicked((current) =>
      current.some((g) => g.slug === goal.slug)
        ? current.filter((g) => g.slug !== goal.slug)
        : current.length >= max
          ? current
          : [...current, { slug: goal.slug, name: goal.name, rating: IMPORTANCE[1].rating }],
    );
  }

  function setImportance(slug, rating) {
    setPicked((current) => current.map((g) => (g.slug === slug ? { ...g, rating } : g)));
  }

  function cancel() {
    setPicked(goals.map(({ slug, name, rating }) => ({ slug, name, rating })));
    setError(null);
    setStage('idle');
    setEditing(false);
  }

  async function save(event) {
    event.preventDefault();
    setStage('busy');

    const response = await portalCall('/patient/shop/goals', { method: 'POST', body: goalsPayload(picked, max) });

    if (!response.ok) {
      setError({
        message: response.status === 422 ? (response.message ?? 'Those goals could not be saved.') : "We couldn't save your goals. Please try again in a moment.",
        reference: response.status >= 500 ? response.requestId : null,
      });
      setStage('error');

      return;
    }

    setStage('idle');
    setEditing(false);
    router.refresh();
  }

  if (!editing) {
    const note = goalSourceNote(source);

    return (
      <section className="prx-card prx-goals" aria-labelledby="goals-title">
        <div className="prx-goals__head">
          <h2 className="prx-section-title" id="goals-title">
            Your goals
          </h2>
          <button type="button" className="prx-order__again-btn" onClick={() => setEditing(true)}>
            {goals.length > 0 ? 'Change goals' : 'Pick your goals'}
          </button>
        </div>
        {goals.length > 0 ? (
          <ul className="prx-goals__list">
            {goals.map((goal) => (
              <li key={goal.slug} className="prx-goal" style={goalStyle(goal.color)}>
                <span className="prx-goal__icon" aria-hidden="true">
                  <Icon name="target" size={18} />
                </span>
                <span className="prx-goal__name">{goal.name}</span>
                <span className="prx-goal__level">{importanceOf(goal.rating).label}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {note ? <p className="prx-muted prx-goals__note">{note}</p> : null}
      </section>
    );
  }

  return (
    <form className="prx-card prx-goals" aria-labelledby="goals-edit-title" onSubmit={save}>
      <div className="prx-goals__head">
        <h2 className="prx-section-title" id="goals-edit-title">
          What would you like help with?
        </h2>
        <span className="prx-row__meta" aria-live="polite">
          {picked.length} of {max} picked
        </span>
      </div>

      <ul className="prx-goals__options">
        {available.map((goal) => {
          const on = pickedSlugs.has(goal.slug);

          return (
            <li key={goal.slug}>
              <button
                type="button"
                className="prx-goal-option"
                aria-pressed={on}
                disabled={!on && full}
                onClick={() => toggle(goal)}
                style={goalStyle(goal.color)}
              >
                <span className="prx-goal-option__name">{goal.name}</span>
                {goal.description ? <span className="prx-goal-option__text">{goal.description}</span> : null}
              </button>
            </li>
          );
        })}
      </ul>

      {picked.length > 0 ? (
        <fieldset className="prx-goals__rank">
          <legend className="prx-section-title">How much does each matter?</legend>
          {picked.map((goal) => (
            <div key={goal.slug} className="prx-goals__rank-row" role="radiogroup" aria-label={goal.name}>
              <span className="prx-goal__name">{goal.name}</span>
              <span className="prx-segmented">
                {IMPORTANCE.map((level) => (
                  <label key={level.key} className="prx-segmented__option">
                    <input
                      type="radio"
                      name={`importance-${goal.slug}`}
                      checked={importanceOf(goal.rating).key === level.key}
                      onChange={() => setImportance(goal.slug, level.rating)}
                    />
                    <span>{level.label}</span>
                  </label>
                ))}
              </span>
            </div>
          ))}
        </fieldset>
      ) : (
        <p className="prx-muted">Saving with nothing picked clears your goals.</p>
      )}

      {stage === 'error' ? (
        <>
          <p className="prx-field__error" role="alert">
            {error.message}
          </p>
          <Reference id={error.reference} />
        </>
      ) : null}

      <div className="prx-goals__actions">
        <button type="submit" className="prx-task__cta prx-task__cta--primary" disabled={stage === 'busy'} aria-busy={stage === 'busy'}>
          {stage === 'busy' ? 'Saving…' : 'Save goals'}
        </button>
        <button type="button" className="prx-link" onClick={cancel} disabled={stage === 'busy'}>
          Cancel
        </button>
      </div>
    </form>
  );
}
