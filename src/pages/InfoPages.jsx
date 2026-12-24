import { Link } from 'react-router-dom';

export function About() {
  return (
    <main className="page container">
      <h1 className="page-title">About DRAPE</h1>
      <div className="prose">
        <p>DRAPE is a demo clothing store designed and built by Abhay Sharma, a computer science student. The products are samples and nothing is shipped.</p>
        <p>The storefront is built with React and Vite. It talks to a Node.js and Express API with a MongoDB database, and online payments run through Razorpay in test mode.</p>
        <p><a className="text-link" href="https://github.com/abhay-sharma-0608/Fashion-Site" target="_blank" rel="noreferrer">See the code on GitHub</a></p>
      </div>
    </main>
  );
}

export function Privacy() {
  return (
    <main className="page container">
      <h1 className="page-title">Privacy</h1>
      <div className="prose">
        <p>DRAPE is a demo store. Please don't enter details you wouldn't want stored in a student project.</p>
        <h2>What is saved</h2>
        <p>If you register, your name, email, optional phone number and password are sent to the store's server. Orders and reviews you submit are saved with your account.</p>
        <p>Your bag and sign-in token are kept in this browser.</p>
        <h2>Payments</h2>
        <p>Online payments open in Razorpay's own window. DRAPE does not see your card number.</p>
      </div>
    </main>
  );
}

export function NotFound() {
  return (
    <main className="page container">
      <h1 className="page-title">Page not found</h1>
      <p style={{ margin: '12px 0 24px' }}>This address doesn't match anything in the store.</p>
      <Link to="/" className="btn btn-primary">Back to home</Link>
    </main>
  );
}
