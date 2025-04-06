import React from 'react';
import { View } from 'react-native';
import MembershipCardSection from './MembershipCardSection';
interface MembershipCardProps {
  membership: {
    duration: string;
    start_date: string;
    bill_date: string;
    payment_mode: string;
    payment_details: string;
    workout_type: string;
    personal_training: string;
  };
}

function MembershipCard({ membership }: MembershipCardProps) {
  return (
    <View className="p-4 flex-col bg-[#1E1E1E] rounded-xl ">
      <MembershipCardSection
        label="Duration:"
        membership={{ value: membership.duration }}
        valueLabel={'months'}
      />
      <MembershipCardSection
        label="Start Date:"
        membership={{
          value: new Date(membership.start_date).toLocaleDateString('en-GB'),
        }}
        valueLabel={''}
      />
      <MembershipCardSection
        label="Bill Date:"
        membership={{
          value: new Date(membership.bill_date).toLocaleDateString('en-GB'),
        }}
        valueLabel={''}
      />
      <MembershipCardSection
        label={'Payment Mode:'}
        membership={{ value: membership.payment_mode }}
        valueLabel={''}
      />
      <MembershipCardSection
        label={'Payment Details:'}
        membership={{ value: membership.payment_details }}
        valueLabel={''}
      />
      <MembershipCardSection
        label={'Workout Type:'}
        membership={{ value: membership.workout_type }}
        valueLabel={''}
      />
      <MembershipCardSection
        label={'Personal Training:'}
        membership={{ value: membership.personal_training }}
        valueLabel={''}
      />
    </View>
  );
}

export default MembershipCard;
