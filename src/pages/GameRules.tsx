import React from 'react';
import { Link } from 'react-router-dom';
import GamesLayout from '../components/GamesLayout';

/** The terms of use for what people type. When they change in a way people must agree to again, raise RULES in worker/moderation.js. */
const GameRules = () => (
  <GamesLayout title="Rules" backTo="/games" backLabel="Games">
    <article className="mx-auto max-w-2xl space-y-5 rounded-lg border bg-card p-5 text-card-foreground shadow-lg sm:p-8 [&_h2]:text-xl [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1">
      <p>
        These are the terms of use for the names and classes people add to ADAL and JuJu’s Games, a service of Dr. Julius I. Jimenez.
        You agree to them before you choose a player name, or make or join a class ladder.
      </p>
      <section className="space-y-2">
        <h2>Names others can see</h2>
        <p>Your player name appears in the public rankings. Your name in a class ladder is seen by your teacher and classmates, and a class name by everyone with its code.</p>
      </section>
      <section className="space-y-2">
        <h2>Not allowed</h2>
        <p>Do not use a name that:</p>
        <ul>
          <li>insults, bullies, threatens or harasses anyone;</li>
          <li>attacks people for their race, ethnic group, religion, disability, age, nationality, sex, sexual orientation or gender identity;</li>
          <li>is sexual, or harms or sexualizes children in any way;</li>
          <li>promotes violence, self-harm, drugs or anything illegal;</li>
          <li>shows someone’s private information, such as a phone number, address or student number;</li>
          <li>pretends to be another person, a teacher or an administrator;</li>
          <li>is an advertisement or a link.</li>
        </ul>
        <p>In a class ladder, use the name your teacher knows you by.</p>
      </section>
      <section className="space-y-2">
        <h2>Report and hide</h2>
        <ul>
          <li>Press the flag beside a name to report it. Dr. Jimenez reviews reports. Who sent one is not saved.</li>
          <li>You can also hide a name. This changes only what you see on that device.</li>
          <li>A teacher can remove a student from a class ladder and block them from joining it again.</li>
          <li>For anything else, <Link className="font-semibold underline" to="/report">report a problem</Link>.</li>
        </ul>
      </section>
      <section className="space-y-2">
        <h2>What can happen</h2>
        <p>
          A name that breaks these rules can be replaced. The player keeps their stars and chooses another. For serious or repeated cases, the player account
          can be suspended: it leaves the rankings and its scores stop counting. It does not affect an ADAL account or coursework.
        </p>
        <p>If you think a decision is wrong, write to <a className="underline" href="mailto:juliusijimenez053@yahoo.com">juliusijimenez053@yahoo.com</a>.</p>
      </section>
      <p className="text-sm text-muted-foreground">
        See also the <a className="underline" href="/ADAL/privacy">privacy notice</a>. Last updated 1 January 2027.
      </p>
    </article>
  </GamesLayout>
);

export default GameRules;
