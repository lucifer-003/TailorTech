import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Navigation */}
      <nav className="flex justify-between items-center px-6 py-4 max-w-7xl mx-auto">
        <div className="text-2xl font-bold text-primary">TailorTech</div>
        <div className="flex gap-4">
          {isAuthenticated ? (
            <Link to="/dashboard" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-600">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="px-4 py-2 text-primary hover:bg-blue-50 rounded-lg">
                Login
              </Link>
              <Link to="/signup" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-600">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl font-bold text-text-primary mb-4">
          Premium Tailoring at Your Doorstep
        </h1>
        <p className="text-xl text-text-secondary mb-8">
          Book tailoring services, track your orders, and get AI-powered style recommendations—all in one place.
        </p>
        {!isAuthenticated && (
          <Link
            to="/signup"
            className="inline-block px-8 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
          >
            Get Started
          </Link>
        )}
      </section>

      {/* Features Section */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-text-primary mb-12">Why Choose TailorTech?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-blue-50 rounded-lg text-center">
              <div className="text-4xl mb-4">🏠</div>
              <h3 className="text-xl font-semibold mb-2">Home Pickup</h3>
              <p className="text-text-secondary">We pick up your garments from your doorstep at your convenience.</p>
            </div>
            <div className="p-6 bg-blue-50 rounded-lg text-center">
              <div className="text-4xl mb-4">⭐</div>
              <h3 className="text-xl font-semibold mb-2">Expert Tailors</h3>
              <p className="text-text-secondary">Work with verified, experienced tailors in your area.</p>
            </div>
            <div className="p-6 bg-blue-50 rounded-lg text-center">
              <div className="text-4xl mb-4">🚚</div>
              <h3 className="text-xl font-semibold mb-2">Fast Delivery</h3>
              <p className="text-text-secondary">Same-day or next-day service depending on your needs.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold text-primary">1000+</div>
            <p className="text-text-secondary">Orders Completed</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary">50+</div>
            <p className="text-text-secondary">Verified Tailors</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary">4.8★</div>
            <p className="text-text-secondary">Average Rating</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-text-primary text-white py-8 text-center">
        <p>&copy; 2024 TailorTech. All rights reserved.</p>
      </footer>
    </div>
  );
}
