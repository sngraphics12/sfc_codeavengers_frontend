
import React from 'react';

const AboutUsPage: React.FC = () => {
    return (
        <div className="bg-surface p-8 rounded-lg shadow-lg">
            <h1 className="text-4xl font-bold text-center mb-6">About EventSphere</h1>
            <p className="text-lg text-text-secondary text-center max-w-3xl mx-auto mb-12">
                EventSphere is a centralized platform designed to bridge the gap between event organizers and participants within our college community. We aim to create a vibrant, connected campus life.
            </p>
            <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                    <h2 className="text-2xl font-bold text-primary mb-4">Our Mission</h2>
                    <p className="text-text-secondary leading-relaxed">
                        Our mission is to simplify event management and boost participation. We eliminate the hassle of manual registrations and scattered information by providing a one-stop solution for discovering, registering for, and managing college events. For organizers, we offer powerful tools to streamline their workflow. For students, we provide a seamless way to engage with campus activities.
                    </p>
                </div>
                <div>
                    <img src="https://picsum.photos/600/400?grayscale" alt="Team working" className="rounded-lg shadow-md" />
                </div>
            </div>
        </div>
    );
};

export default AboutUsPage;
